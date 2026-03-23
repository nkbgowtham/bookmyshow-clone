package repository

import (
	"context"
	"errors"
	"time"

	"gorm.io/gorm"

	"github.com/bookmyshow/backend/internal/models"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type bookingRepository struct {
	db *gorm.DB
}

func NewBookingRepository(db *gorm.DB) BookingRepository {
	return &bookingRepository{db: db}
}

func (r *bookingRepository) Create(ctx context.Context, booking *models.Booking, seats []models.BookingSeat, showtimeID, userID int64, seatIDs []int64) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		// Verify user locks still exist and are valid
		var locks []models.SeatLock
		if err := tx.Raw(`SELECT * FROM seat_locks
			WHERE showtime_id = ? AND user_id = ? AND expires_at > NOW() FOR UPDATE`,
			showtimeID, userID).Scan(&locks).Error; err != nil {
			return pkgerrors.Internal(err)
		}

		lockMap := make(map[int64]bool)
		for _, l := range locks {
			lockMap[int64(l.SeatID)] = true
		}
		for _, seatID := range seatIDs {
			if !lockMap[seatID] {
				return pkgerrors.FailedPrecondition("seat locks expired or not held by user")
			}
		}

		// Create booking
		if err := tx.Create(booking).Error; err != nil {
			if isDuplicateKeyError(err) {
				return pkgerrors.AlreadyExists("booking reference already exists")
			}
			return pkgerrors.Internal(err)
		}

		// Create booking seats
		for i := range seats {
			seats[i].BookingID = booking.ID
		}
		if err := tx.Create(&seats).Error; err != nil {
			return pkgerrors.Internal(err)
		}

		// Delete seat locks
		if err := tx.Where("showtime_id = ? AND user_id = ? AND seat_id IN ?",
			showtimeID, userID, seatIDs).Delete(&models.SeatLock{}).Error; err != nil {
			return pkgerrors.Internal(err)
		}

		return nil
	})
}

func (r *bookingRepository) GetByID(ctx context.Context, id int64) (*models.Booking, error) {
	var booking models.Booking
	if err := r.db.WithContext(ctx).
		Preload("BookingSeats").
		Preload("BookingSeats.Seat").
		Preload("BookingSeats.Seat.SeatType").
		Preload("Showtime").
		Preload("Showtime.Movie").
		Preload("Showtime.Screen").
		Preload("Showtime.Screen.Theatre").
		Preload("Payment").
		First(&booking, id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, pkgerrors.NotFound("booking not found")
		}
		return nil, pkgerrors.Internal(err)
	}
	return &booking, nil
}

func (r *bookingRepository) ListByUser(ctx context.Context, userID int64, page, pageSize int) ([]models.Booking, int64, error) {
	q := r.db.WithContext(ctx).Model(&models.Booking{}).Where("user_id = ?", userID)

	var total int64
	if err := q.Count(&total).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	var bookings []models.Booking
	offset := (page - 1) * pageSize
	if err := q.
		Preload("BookingSeats").
		Preload("BookingSeats.Seat").
		Preload("BookingSeats.Seat.SeatType").
		Preload("Showtime").
		Preload("Showtime.Movie").
		Preload("Showtime.Screen").
		Preload("Showtime.Screen.Theatre").
		Preload("Payment").
		Order("created_at DESC").
		Offset(offset).Limit(pageSize).
		Find(&bookings).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	return bookings, total, nil
}

func (r *bookingRepository) CountConfirmedByShowtime(ctx context.Context, showtimeID int64) (int64, error) {
	var count int64
	if err := r.db.WithContext(ctx).Model(&models.Booking{}).
		Where("showtime_id = ? AND status = 'CONFIRMED'", showtimeID).
		Count(&count).Error; err != nil {
		return 0, pkgerrors.Internal(err)
	}
	return count, nil
}

func (r *bookingRepository) Cancel(ctx context.Context, id, userID int64) error {
	result := r.db.WithContext(ctx).Model(&models.Booking{}).
		Where("id = ? AND user_id = ? AND status != 'CANCELLED'", id, userID).
		Updates(map[string]interface{}{
			"status":     "CANCELLED",
			"updated_at": time.Now(),
		})
	if result.Error != nil {
		return pkgerrors.Internal(result.Error)
	}
	if result.RowsAffected == 0 {
		return pkgerrors.FailedPrecondition("booking not found or already cancelled")
	}
	return nil
}
