package repository

import (
	"context"
	"errors"
	"time"

	"gorm.io/gorm"

	"github.com/bookmyshow/backend/internal/models"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type paymentRepository struct {
	db *gorm.DB
}

func NewPaymentRepository(db *gorm.DB) PaymentRepository {
	return &paymentRepository{db: db}
}

func (r *paymentRepository) Create(ctx context.Context, p *models.Payment) error {
	if err := r.db.WithContext(ctx).Create(p).Error; err != nil {
		if isDuplicateKeyError(err) {
			return pkgerrors.AlreadyExists("payment already exists for this booking")
		}
		return pkgerrors.Internal(err)
	}
	return nil
}

func (r *paymentRepository) GetByBookingID(ctx context.Context, bookingID int64) (*models.Payment, error) {
	var payment models.Payment
	if err := r.db.WithContext(ctx).Where("booking_id = ?", bookingID).First(&payment).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, pkgerrors.NotFound("payment not found")
		}
		return nil, pkgerrors.Internal(err)
	}
	return &payment, nil
}

func (r *paymentRepository) UpdateStatus(ctx context.Context, id int64, paymentStatus, gatewayRef string) error {
	updates := map[string]interface{}{
		"status":     paymentStatus,
		"updated_at": time.Now(),
	}
	if gatewayRef != "" {
		updates["gateway_ref"] = gatewayRef
	}
	result := r.db.WithContext(ctx).Model(&models.Payment{}).Where("id = ?", id).Updates(updates)
	if result.Error != nil {
		return pkgerrors.Internal(result.Error)
	}
	return nil
}

func (r *paymentRepository) ProcessCallback(ctx context.Context, gatewayRef, paymentStatus string) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var payment models.Payment
		if err := tx.Where("gateway_ref = ?", gatewayRef).First(&payment).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return pkgerrors.NotFound("payment not found")
			}
			return pkgerrors.Internal(err)
		}

		payment.Status = paymentStatus
		payment.UpdatedAt = time.Now()
		if err := tx.Save(&payment).Error; err != nil {
			return pkgerrors.Internal(err)
		}

		if paymentStatus == "SUCCESS" {
			if err := tx.Model(&models.Booking{}).Where("id = ?", payment.BookingID).
				Updates(map[string]interface{}{
					"status":     "CONFIRMED",
					"updated_at": time.Now(),
				}).Error; err != nil {
				return pkgerrors.Internal(err)
			}
		}

		return nil
	})
}
