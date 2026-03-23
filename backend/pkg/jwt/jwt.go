package jwt

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type Claims struct {
	UserID int64  `json:"user_id"`
	Email  string `json:"email"`
	Role   string `json:"role"`
	jwt.RegisteredClaims
}

type Manager struct {
	secret                string
	accessTokenTTLMinutes int
	refreshTokenTTLDays   int
}

func NewManager(secret string, accessTTL int, refreshTTL int) *Manager {
	return &Manager{
		secret:                secret,
		accessTokenTTLMinutes: accessTTL,
		refreshTokenTTLDays:   refreshTTL,
	}
}

func (m *Manager) IssueAccessToken(userID int64, email, role string) (string, error) {
	claims := Claims{
		UserID: userID,
		Email:  email,
		Role:   role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Duration(m.accessTokenTTLMinutes) * time.Minute)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString([]byte(m.secret))
}

// RefreshTokenTTL returns the refresh token TTL duration.
func (m *Manager) RefreshTokenTTL() time.Duration {
	return time.Duration(m.refreshTokenTTLDays) * 24 * time.Hour
}

// GenerateRefreshToken generates an opaque random refresh token.
// Returns plain (sent to client) and hashed (stored in DB).
func GenerateRefreshToken() (plain string, hashed string, err error) {
	b := make([]byte, 32)
	if _, err = rand.Read(b); err != nil {
		return
	}
	plain = hex.EncodeToString(b)
	h := sha256.Sum256([]byte(plain))
	hashed = hex.EncodeToString(h[:])
	return
}

// HashRefreshToken hashes an existing refresh token for DB lookup.
func HashRefreshToken(plain string) string {
	h := sha256.Sum256([]byte(plain))
	return hex.EncodeToString(h[:])
}

func (m *Manager) ValidateAccessToken(tokenStr string) (*Claims, error) {
	token, err := jwt.ParseWithClaims(tokenStr, &Claims{}, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method")
		}
		return []byte(m.secret), nil
	})
	if err != nil {
		return nil, err
	}
	claims, ok := token.Claims.(*Claims)
	if !ok || !token.Valid {
		return nil, fmt.Errorf("invalid token")
	}
	return claims, nil
}
