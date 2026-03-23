package handler

import (
	"context"

	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"

	authv1 "github.com/bookmyshow/backend/gen/auth/v1"
	"github.com/bookmyshow/backend/internal/service"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
	"github.com/bookmyshow/backend/pkg/jwt"
	"github.com/bookmyshow/backend/internal/interceptor"
)

type AuthHandler struct {
	authv1.UnimplementedAuthServiceServer
	svc        *service.AuthService
	jwtManager *jwt.Manager
}

func NewAuthHandler(svc *service.AuthService, jwtManager *jwt.Manager) *AuthHandler {
	return &AuthHandler{svc: svc, jwtManager: jwtManager}
}

func (h *AuthHandler) Register(ctx context.Context, req *authv1.RegisterRequest) (*authv1.RegisterResponse, error) {
	if req.Name == "" || req.Email == "" || req.Password == "" {
		return nil, pkgerrors.InvalidArg("name, email and password are required")
	}
	if len(req.Password) < 8 {
		return nil, pkgerrors.InvalidArg("password must be at least 8 characters")
	}

	user, err := h.svc.Register(ctx, req.Name, req.Email, req.Password, req.Phone)
	if err != nil {
		return nil, err
	}

	return &authv1.RegisterResponse{
		User: &authv1.User{
			Id:    int64(user.ID),
			Name:  user.Name,
			Email: user.Email,
			Phone: phoneStr(user.Phone),
			Role:  user.Role,
		},
	}, nil
}

func (h *AuthHandler) Login(ctx context.Context, req *authv1.LoginRequest) (*authv1.LoginResponse, error) {
	if req.Email == "" || req.Password == "" {
		return nil, pkgerrors.InvalidArg("email and password are required")
	}

	accessToken, refreshToken, user, err := h.svc.Login(ctx, req.Email, req.Password)
	if err != nil {
		return nil, err
	}

	return &authv1.LoginResponse{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
		ExpiresIn:    900,
		User: &authv1.User{
			Id:    int64(user.ID),
			Name:  user.Name,
			Email: user.Email,
			Phone: phoneStr(user.Phone),
			Role:  user.Role,
		},
	}, nil
}

func (h *AuthHandler) RefreshToken(ctx context.Context, req *authv1.RefreshTokenRequest) (*authv1.RefreshTokenResponse, error) {
	if req.RefreshToken == "" {
		return nil, pkgerrors.InvalidArg("refresh_token is required")
	}

	newAccess, newRefresh, err := h.svc.RefreshToken(ctx, req.RefreshToken)
	if err != nil {
		return nil, err
	}

	return &authv1.RefreshTokenResponse{
		AccessToken:  newAccess,
		RefreshToken: newRefresh,
		ExpiresIn:    900,
	}, nil
}

func (h *AuthHandler) Logout(ctx context.Context, req *authv1.LogoutRequest) (*authv1.LogoutResponse, error) {
	userID, ok := interceptor.UserIDFromContext(ctx)
	if !ok {
		return nil, status.Error(codes.Unauthenticated, "not authenticated")
	}

	if err := h.svc.Logout(ctx, userID); err != nil {
		return nil, err
	}

	return &authv1.LogoutResponse{}, nil
}

func phoneStr(p *string) string {
	if p == nil {
		return ""
	}
	return *p
}
