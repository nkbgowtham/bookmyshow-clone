package interceptor

import (
	"context"
	"strings"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/metadata"
	"google.golang.org/grpc/status"

	"github.com/bookmyshow/backend/pkg/jwt"
)

type contextKey int

const (
	contextKeyUserID contextKey = iota
	contextKeyRole
)

// skipList maps full method paths that are publicly accessible (no auth required).
var skipList = map[string]bool{
	"/auth.v1.AuthService/Register":          true,
	"/auth.v1.AuthService/Login":             true,
	"/auth.v1.AuthService/RefreshToken":      true,
	"/movie.v1.MovieService/ListMovies":      true,
	"/movie.v1.MovieService/GetMovie":        true,
	"/movie.v1.MovieService/SearchMovies":    true,
	"/theatre.v1.TheatreService/ListTheatres": true,
	"/theatre.v1.TheatreService/GetTheatre":  true,
	"/theatre.v1.TheatreService/ListScreens": true,
	"/showtime.v1.ShowtimeService/ListShowtimes": true,
	"/showtime.v1.ShowtimeService/GetShowtime":   true,
	"/seat.v1.SeatService/GetSeatMap":        true,
	"/payment.v1.PaymentService/PaymentCallback": true,
}

// adminList maps full method paths that require ADMIN role.
var adminList = map[string]bool{
	"/movie.v1.MovieService/CreateMovie":               true,
	"/movie.v1.MovieService/UpdateMovie":               true,
	"/movie.v1.MovieService/DeleteMovie":               true,
	"/movie.v1.MovieService/AddMovieImage":             true,
	"/movie.v1.MovieService/DeleteMovieImage":          true,
	"/theatre.v1.TheatreService/CreateTheatre":         true,
	"/theatre.v1.TheatreService/UpdateTheatre":         true,
	"/theatre.v1.TheatreService/CreateScreen":          true,
	"/theatre.v1.TheatreService/CreateSeatTemplate":    true,
	"/theatre.v1.TheatreService/ListSeatTemplates":     true,
	"/showtime.v1.ShowtimeService/CreateShowtime":      true,
	"/showtime.v1.ShowtimeService/UpdateShowtime":      true,
}

// Auth returns a gRPC unary interceptor that validates JWT tokens.
func Auth(jwtManager *jwt.Manager) grpc.UnaryServerInterceptor {
	return func(ctx context.Context, req interface{}, info *grpc.UnaryServerInfo, handler grpc.UnaryHandler) (interface{}, error) {
		if skipList[info.FullMethod] {
			return handler(ctx, req)
		}

		token, err := extractBearerToken(ctx)
		if err != nil {
			return nil, status.Error(codes.Unauthenticated, "missing or invalid authorization token")
		}

		claims, err := jwtManager.ValidateAccessToken(token)
		if err != nil {
			return nil, status.Error(codes.Unauthenticated, "invalid or expired token")
		}

		if adminList[info.FullMethod] && claims.Role != "ADMIN" {
			return nil, status.Error(codes.PermissionDenied, "admin role required")
		}

		ctx = context.WithValue(ctx, contextKeyUserID, claims.UserID)
		ctx = context.WithValue(ctx, contextKeyRole, claims.Role)

		return handler(ctx, req)
	}
}

func extractBearerToken(ctx context.Context) (string, error) {
	md, ok := metadata.FromIncomingContext(ctx)
	if !ok {
		return "", status.Error(codes.Unauthenticated, "no metadata")
	}

	values := md.Get("authorization")
	if len(values) == 0 {
		return "", status.Error(codes.Unauthenticated, "missing authorization header")
	}

	authHeader := values[0]
	if !strings.HasPrefix(authHeader, "Bearer ") {
		return "", status.Error(codes.Unauthenticated, "invalid authorization format")
	}

	return strings.TrimPrefix(authHeader, "Bearer "), nil
}

// UserIDFromContext extracts user ID from context.
func UserIDFromContext(ctx context.Context) (int64, bool) {
	v := ctx.Value(contextKeyUserID)
	if v == nil {
		return 0, false
	}
	id, ok := v.(int64)
	return id, ok
}

// RoleFromContext extracts user role from context.
func RoleFromContext(ctx context.Context) (string, bool) {
	v := ctx.Value(contextKeyRole)
	if v == nil {
		return "", false
	}
	role, ok := v.(string)
	return role, ok
}
