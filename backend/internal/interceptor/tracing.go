package interceptor

import (
	"context"

	"go.uber.org/zap"
	"google.golang.org/grpc"

	"github.com/bookmyshow/backend/pkg/logger"
)

// Tracing returns a gRPC unary interceptor that adds basic tracing.
// In production, this would integrate with OpenTelemetry.
func Tracing() grpc.UnaryServerInterceptor {
	return func(ctx context.Context, req interface{}, info *grpc.UnaryServerInfo, handler grpc.UnaryHandler) (interface{}, error) {
		// Simple no-op tracing placeholder.
		// Replace with otelgrpc.UnaryServerInterceptor() when OTel is configured.
		log := logger.Get()
		log.Debug("tracing span start", zap.String("method", info.FullMethod))

		resp, err := handler(ctx, req)

		log.Debug("tracing span end", zap.String("method", info.FullMethod))
		return resp, err
	}
}
