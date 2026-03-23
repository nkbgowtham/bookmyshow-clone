package service

import (
	"context"
	"time"

	"go.uber.org/zap"

	"github.com/bookmyshow/backend/internal/repository"
	"github.com/bookmyshow/backend/pkg/logger"
)

func StartCleanupJob(ctx context.Context, repo repository.SeatRepository, intervalSecs int) {
	ticker := time.NewTicker(time.Duration(intervalSecs) * time.Second)
	go func() {
		for {
			select {
			case <-ticker.C:
				count, err := repo.CleanupExpiredLocks(ctx)
				if err != nil {
					logger.Get().Error("failed to cleanup expired locks", zap.Error(err))
				} else {
					logger.Get().Info("cleaned expired locks", zap.Int64("count", count))
				}
			case <-ctx.Done():
				ticker.Stop()
				return
			}
		}
	}()
}
