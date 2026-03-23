package interceptor

import (
	"context"
	"time"

	"go.uber.org/zap"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"

	"github.com/bookmyshow/backend/pkg/logger"
)

// Logger returns a gRPC unary interceptor that logs each RPC call.
func Logger() grpc.UnaryServerInterceptor {
	return func(ctx context.Context, req interface{}, info *grpc.UnaryServerInfo, handler grpc.UnaryHandler) (interface{}, error) {
		start := time.Now()

		resp, err := handler(ctx, req)

		duration := time.Since(start)
		code := codes.OK
		if st, ok := status.FromError(err); ok {
			code = st.Code()
		}

		log := logger.Get()
		fields := []zap.Field{
			zap.String("method", info.FullMethod),
			zap.Duration("duration", duration),
			zap.String("status", code.String()),
		}

		if userID, ok := UserIDFromContext(ctx); ok {
			fields = append(fields, zap.Int64("user_id", userID))
		}

		switch {
		case code == codes.OK:
			log.Info("gRPC call", fields...)
		case code >= codes.InvalidArgument && code <= codes.NotFound || code == codes.AlreadyExists || code == codes.FailedPrecondition || code == codes.Unauthenticated || code == codes.PermissionDenied:
			log.Warn("gRPC client error", fields...)
		default:
			log.Error("gRPC server error", fields...)
		}

		return resp, err
	}
}
