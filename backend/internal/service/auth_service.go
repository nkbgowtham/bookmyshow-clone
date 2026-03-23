package service

import (
	"context"
	"time"

	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/repository"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
	"github.com/bookmyshow/backend/pkg/jwt"
	"github.com/bookmyshow/backend/pkg/password"
)

type AuthService struct {
	userRepo   repository.UserRepository
	jwtManager *jwt.Manager
}

func NewAuthService(userRepo repository.UserRepository, jwtManager *jwt.Manager) *AuthService {
	return &AuthService{
		userRepo:   userRepo,
		jwtManager: jwtManager,
	}
}

func (s *AuthService) Register(ctx context.Context, name, email, pass, phone string) (*models.User, error) {
	hashedPw, err := password.Hash(pass)
	if err != nil {
		return nil, pkgerrors.Internal(err)
	}

	user := &models.User{
		Name:         name,
		Email:        email,
		PasswordHash: hashedPw,
		IsActive:     true,
		Role:         "USER",
	}
	if phone != "" {
		user.Phone = &phone
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, err
	}

	return user, nil
}

func (s *AuthService) Login(ctx context.Context, email, pass string) (accessToken, refreshToken string, user *models.User, err error) {
	user, err = s.userRepo.FindByEmail(ctx, email)
	if err != nil {
		return "", "", nil, pkgerrors.Unauthenticated("invalid email or password")
	}

	if !password.Compare(pass, user.PasswordHash) {
		return "", "", nil, pkgerrors.Unauthenticated("invalid email or password")
	}

	accessToken, err = s.jwtManager.IssueAccessToken(int64(user.ID), user.Email, user.Role)
	if err != nil {
		return "", "", nil, pkgerrors.Internal(err)
	}

	plain, hashed, err := jwt.GenerateRefreshToken()
	if err != nil {
		return "", "", nil, pkgerrors.Internal(err)
	}

	rt := &models.RefreshToken{
		UserID:    user.ID,
		TokenHash: hashed,
		ExpiresAt: time.Now().Add(s.jwtManager.RefreshTokenTTL()),
	}
	if err := s.userRepo.CreateRefreshToken(ctx, rt); err != nil {
		return "", "", nil, pkgerrors.Internal(err)
	}

	return accessToken, plain, user, nil
}

func (s *AuthService) RefreshToken(ctx context.Context, refreshToken string) (newAccess, newRefresh string, err error) {
	hash := jwt.HashRefreshToken(refreshToken)

	rt, err := s.userRepo.FindRefreshTokenByHash(ctx, hash)
	if err != nil {
		return "", "", pkgerrors.Unauthenticated("invalid or expired refresh token")
	}

	if rt.ExpiresAt.Before(time.Now()) {
		return "", "", pkgerrors.Unauthenticated("refresh token expired")
	}

	user, err := s.userRepo.FindByID(ctx, rt.UserID)
	if err != nil {
		return "", "", pkgerrors.Unauthenticated("user not found")
	}

	// Token rotation: delete old, issue new
	if err := s.userRepo.DeleteRefreshToken(ctx, rt.ID); err != nil {
		return "", "", pkgerrors.Internal(err)
	}

	newAccess, err = s.jwtManager.IssueAccessToken(int64(user.ID), user.Email, user.Role)
	if err != nil {
		return "", "", pkgerrors.Internal(err)
	}

	plain, hashed, err := jwt.GenerateRefreshToken()
	if err != nil {
		return "", "", pkgerrors.Internal(err)
	}

	newRt := &models.RefreshToken{
		UserID:    user.ID,
		TokenHash: hashed,
		ExpiresAt: time.Now().Add(s.jwtManager.RefreshTokenTTL()),
	}
	if err := s.userRepo.CreateRefreshToken(ctx, newRt); err != nil {
		return "", "", pkgerrors.Internal(err)
	}

	return newAccess, plain, nil
}

func (s *AuthService) Logout(ctx context.Context, userID int64) error {
	return s.userRepo.DeleteAllRefreshTokensForUser(ctx, uint(userID))
}
