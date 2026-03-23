package repository

import (
	"context"
	"time"

	"gorm.io/gorm"

	"github.com/bookmyshow/backend/internal/models"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type seatRepository struct {
	db *gorm.DB
}

func NewSeatRepository(db *gorm.DB) SeatRepository {
	return &seatRepository{db: db}
}

func (r *seatRepository) GetByScreenID(ctx context.Context, screenID int64) ([]models.Seat, error) {
	var seats []models.Seat
	if err := r.db.WithContext(ctx).
		Preload("SeatType").
		Where("screen_id = ? AND is_active = 1", screenID).
		Find(&seats).Error; err != nil {
		return nil, pkgerrors.Internal(err)
	}
	return seats, nil
}

func (r *seatRepository) GetByIDs(ctx context.Context, ids []int64) ([]models.Seat, error) {
	var seats []models.Seat
	if err := r.db.WithContext(ctx).
		Preload("SeatType").
		Where("id IN ? AND is_active = 1", ids).
		Find(&seats).Error; err != nil {
		return nil, pkgerrors.Internal(err)
	}
	return seats, nil
}

func (r *seatRepository) LockSeats(ctx context.Context, locks []models.SeatLock) error {
	if len(locks) == 0 {
		return nil
	}

	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		showtimeID := locks[0].ShowtimeID
		userID := locks[0].UserID
		seatIDs := make([]uint, len(locks))
		for i, l := range locks {
			seatIDs[i] = l.SeatID
		}

		// Pessimistic lock on seat rows
		var seats []models.Seat
		if err := tx.Raw("SELECT id FROM seats WHERE id IN ? AND is_active = 1 FOR UPDATE", seatIDs).
			Scan(&seats).Error; err != nil {
			return pkgerrors.Internal(err)
		}
		if len(seats) != len(seatIDs) {
			return pkgerrors.NotFound("one or more seats not found or inactive")
		}

		// Check existing valid locks
		var existingLocks []models.SeatLock
		if err := tx.Raw(`SELECT seat_id FROM seat_locks
			WHERE seat_id IN ? AND showtime_id = ? AND expires_at > NOW() FOR UPDATE`,
			seatIDs, showtimeID).Scan(&existingLocks).Error; err != nil {
			return pkgerrors.Internal(err)
		}
		if len(existingLocks) > 0 {
			return pkgerrors.FailedPrecondition("one or more seats are already locked")
		}

		// Check booked seats
		var bookedSeatIDs []uint
		if err := tx.Raw(`SELECT bs.seat_id FROM booking_seats bs
			JOIN bookings b ON b.id = bs.booking_id
			WHERE bs.seat_id IN ? AND b.showtime_id = ? AND b.status IN ('PENDING', 'CONFIRMED')`,
			seatIDs, showtimeID).Scan(&bookedSeatIDs).Error; err != nil {
			return pkgerrors.Internal(err)
		}
		if len(bookedSeatIDs) > 0 {
			return pkgerrors.FailedPrecondition("one or more seats are already booked")
		}

		// Delete any existing expired locks for this user+showtime first
		if err := tx.Where("showtime_id = ? AND user_id = ?", showtimeID, userID).
			Delete(&models.SeatLock{}).Error; err != nil {
			return pkgerrors.Internal(err)
		}

		// Insert new locks
		if err := tx.Create(&locks).Error; err != nil {
			if isDuplicateKeyError(err) {
				return pkgerrors.FailedPrecondition("one or more seats are already locked")
			}
			return pkgerrors.Internal(err)
		}

		return nil
	})
}

func (r *seatRepository) UnlockSeats(ctx context.Context, showtimeID, userID int64, seatIDs []int64) error {
	result := r.db.WithContext(ctx).
		Where("showtime_id = ? AND user_id = ? AND seat_id IN ?", showtimeID, userID, seatIDs).
		Delete(&models.SeatLock{})
	if result.Error != nil {
		return pkgerrors.Internal(result.Error)
	}
	return nil
}

func (r *seatRepository) GetLockedSeats(ctx context.Context, showtimeID int64) ([]models.SeatLock, error) {
	var locks []models.SeatLock
	if err := r.db.WithContext(ctx).
		Where("showtime_id = ? AND expires_at > ?", showtimeID, time.Now()).
		Find(&locks).Error; err != nil {
		return nil, pkgerrors.Internal(err)
	}
	return locks, nil
}

func (r *seatRepository) GetUserLocks(ctx context.Context, showtimeID, userID int64) ([]models.SeatLock, error) {
	var locks []models.SeatLock
	if err := r.db.WithContext(ctx).
		Where("showtime_id = ? AND user_id = ? AND expires_at > ?", showtimeID, userID, time.Now()).
		Find(&locks).Error; err != nil {
		return nil, pkgerrors.Internal(err)
	}
	return locks, nil
}

func (r *seatRepository) CleanupExpiredLocks(ctx context.Context) (int64, error) {
	result := r.db.WithContext(ctx).
		Where("expires_at < ?", time.Now()).
		Delete(&models.SeatLock{})
	if result.Error != nil {
		return 0, pkgerrors.Internal(result.Error)
	}
	return result.RowsAffected, nil
}

func (r *seatRepository) GetBookedSeats(ctx context.Context, showtimeID int64) ([]int64, error) {
	var seatIDs []int64
	if err := r.db.WithContext(ctx).Raw(`
		SELECT bs.seat_id FROM booking_seats bs
		JOIN bookings b ON b.id = bs.booking_id
		WHERE b.showtime_id = ? AND b.status IN ('PENDING', 'CONFIRMED')`,
		showtimeID).Scan(&seatIDs).Error; err != nil {
		return nil, pkgerrors.Internal(err)
	}
	return seatIDs, nil
}
