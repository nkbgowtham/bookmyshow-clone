package service

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"strings"
	"time"

	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/repository"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type BookingService struct {
	bookingRepo  repository.BookingRepository
	seatRepo     repository.SeatRepository
	showtimeRepo repository.ShowtimeRepository
}

func NewBookingService(
	bookingRepo repository.BookingRepository,
	seatRepo repository.SeatRepository,
	showtimeRepo repository.ShowtimeRepository,
) *BookingService {
	return &BookingService{
		bookingRepo:  bookingRepo,
		seatRepo:     seatRepo,
		showtimeRepo: showtimeRepo,
	}
}

func (s *BookingService) CreateBooking(ctx context.Context, userID, showtimeID int64, seatIDs []int64) (*models.Booking, error) {
	showtime, err := s.showtimeRepo.GetByID(ctx, showtimeID)
	if err != nil {
		return nil, err
	}

	seats, err := s.seatRepo.GetByIDs(ctx, seatIDs)
	if err != nil {
		return nil, err
	}
	if len(seats) != len(seatIDs) {
		return nil, pkgerrors.NotFound("one or more seats not found")
	}

	// Calculate total_amount
	var totalAmount float64
	bookingSeats := make([]models.BookingSeat, len(seats))
	for i, seat := range seats {
		price := showtime.BasePrice * seat.SeatType.PriceMultiplier
		totalAmount += price
		bookingSeats[i] = models.BookingSeat{
			SeatID: seat.ID,
			Price:  price,
		}
	}

	bookingRef, err := generateBookingRef()
	if err != nil {
		return nil, pkgerrors.Internal(err)
	}

	booking := &models.Booking{
		UserID:      uint(userID),
		ShowtimeID:  uint(showtimeID),
		TotalAmount: totalAmount,
		Status:      "PENDING",
		BookingRef:  bookingRef,
	}

	if err := s.bookingRepo.Create(ctx, booking, bookingSeats, showtimeID, userID, seatIDs); err != nil {
		return nil, err
	}

	return s.bookingRepo.GetByID(ctx, int64(booking.ID))
}

func (s *BookingService) GetBooking(ctx context.Context, id, userID int64, isAdmin bool) (*models.Booking, error) {
	booking, err := s.bookingRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if !isAdmin && int64(booking.UserID) != userID {
		return nil, pkgerrors.PermissionDenied("booking does not belong to you")
	}

	return booking, nil
}

func (s *BookingService) ListUserBookings(ctx context.Context, userID int64, page, pageSize int) ([]models.Booking, int64, error) {
	return s.bookingRepo.ListByUser(ctx, userID, page, pageSize)
}

func (s *BookingService) CancelBooking(ctx context.Context, id, userID int64, isAdmin bool) (*models.Booking, error) {
	booking, err := s.bookingRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if !isAdmin && int64(booking.UserID) != userID {
		return nil, pkgerrors.PermissionDenied("booking does not belong to you")
	}

	if booking.Status == "CANCELLED" {
		return nil, pkgerrors.FailedPrecondition("booking is already cancelled")
	}

	if booking.Showtime.StartTime.Before(time.Now()) {
		return nil, pkgerrors.FailedPrecondition("cannot cancel a booking for a showtime that has already started")
	}

	if err := s.bookingRepo.Cancel(ctx, id, int64(booking.UserID)); err != nil {
		return nil, err
	}

	booking.Status = "CANCELLED"
	return booking, nil
}

func generateBookingRef() (string, error) {
	b := make([]byte, 4)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	ref := strings.ToUpper(hex.EncodeToString(b))
	return fmt.Sprintf("BMS-%s", ref), nil
}
