package service

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"

	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/repository"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type PaymentService struct {
	paymentRepo repository.PaymentRepository
	bookingRepo repository.BookingRepository
}

func NewPaymentService(paymentRepo repository.PaymentRepository, bookingRepo repository.BookingRepository) *PaymentService {
	return &PaymentService{paymentRepo: paymentRepo, bookingRepo: bookingRepo}
}

func (s *PaymentService) InitiatePayment(ctx context.Context, bookingID, userID int64) (*models.Payment, string, error) {
	booking, err := s.bookingRepo.GetByID(ctx, bookingID)
	if err != nil {
		return nil, "", err
	}

	if int64(booking.UserID) != userID {
		return nil, "", pkgerrors.PermissionDenied("booking does not belong to you")
	}

	if booking.Status != "PENDING" {
		return nil, "", pkgerrors.FailedPrecondition("booking is not in PENDING state")
	}

	// Check if payment already exists
	existing, _ := s.paymentRepo.GetByBookingID(ctx, bookingID)
	if existing != nil {
		return nil, "", pkgerrors.FailedPrecondition("payment already initiated for this booking")
	}

	// Generate mock gateway reference
	b := make([]byte, 8)
	if _, err := rand.Read(b); err != nil {
		return nil, "", pkgerrors.Internal(err)
	}
	gatewayRef := "GW-" + hex.EncodeToString(b)

	payment := &models.Payment{
		BookingID:  booking.ID,
		Amount:     booking.TotalAmount,
		Status:     "PENDING",
		GatewayRef: &gatewayRef,
	}

	if err := s.paymentRepo.Create(ctx, payment); err != nil {
		return nil, "", err
	}

	// Mock payment URL
	paymentURL := fmt.Sprintf("http://localhost:8080/mock-payment?ref=%s&amount=%.2f", gatewayRef, booking.TotalAmount)

	return payment, paymentURL, nil
}

func (s *PaymentService) PaymentCallback(ctx context.Context, gatewayRef, status, transactionID string) error {
	validStatuses := map[string]bool{"SUCCESS": true, "FAILED": true}
	if !validStatuses[status] {
		return pkgerrors.InvalidArg("status must be SUCCESS or FAILED")
	}

	return s.paymentRepo.ProcessCallback(ctx, gatewayRef, status)
}

func (s *PaymentService) GetPaymentStatus(ctx context.Context, bookingID, userID int64, isAdmin bool) (*models.Payment, error) {
	booking, err := s.bookingRepo.GetByID(ctx, bookingID)
	if err != nil {
		return nil, err
	}

	if !isAdmin && int64(booking.UserID) != userID {
		return nil, pkgerrors.PermissionDenied("booking does not belong to you")
	}

	return s.paymentRepo.GetByBookingID(ctx, bookingID)
}
