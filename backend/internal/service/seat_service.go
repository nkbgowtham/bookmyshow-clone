package service

import (
	"context"
	"fmt"
	"time"

	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/repository"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type SeatInfo struct {
	ID              int64
	RowLabel        string
	SeatNumber      uint
	SeatTypeID      int64
	SeatTypeName    string
	PriceMultiplier float64
	Status          string
	Price           float64
}

type SeatMapResult struct {
	ScreenName string
	Seats      []SeatInfo
}

type LockSeatsResult struct {
	LockID      string
	ExpiresAt   time.Time
	LockedSeats []SeatInfo
}

type SeatService struct {
	seatRepo     repository.SeatRepository
	showtimeRepo repository.ShowtimeRepository
	ttlMinutes   int
}

func NewSeatService(seatRepo repository.SeatRepository, showtimeRepo repository.ShowtimeRepository, ttlMinutes int) *SeatService {
	return &SeatService{seatRepo: seatRepo, showtimeRepo: showtimeRepo, ttlMinutes: ttlMinutes}
}

func (s *SeatService) GetSeatMap(ctx context.Context, showtimeID int64) (*SeatMapResult, error) {
	showtime, err := s.showtimeRepo.GetByID(ctx, showtimeID)
	if err != nil {
		return nil, err
	}

	seats, err := s.seatRepo.GetByScreenID(ctx, int64(showtime.ScreenID))
	if err != nil {
		return nil, err
	}

	lockedSeats, err := s.seatRepo.GetLockedSeats(ctx, showtimeID)
	if err != nil {
		return nil, err
	}
	lockedMap := make(map[uint]bool)
	for _, l := range lockedSeats {
		lockedMap[l.SeatID] = true
	}

	bookedIDs, err := s.seatRepo.GetBookedSeats(ctx, showtimeID)
	if err != nil {
		return nil, err
	}
	bookedMap := make(map[int64]bool)
	for _, id := range bookedIDs {
		bookedMap[id] = true
	}

	result := &SeatMapResult{
		ScreenName: showtime.Screen.Name,
	}

	for _, seat := range seats {
		si := SeatInfo{
			ID:              int64(seat.ID),
			RowLabel:        seat.RowLabel,
			SeatNumber:      seat.SeatNumber,
			SeatTypeID:      int64(seat.SeatType.ID),
			SeatTypeName:    seat.SeatType.Name,
			PriceMultiplier: seat.SeatType.PriceMultiplier,
			Price:           showtime.BasePrice * seat.SeatType.PriceMultiplier,
		}

		if bookedMap[int64(seat.ID)] {
			si.Status = "BOOKED"
		} else if lockedMap[seat.ID] {
			si.Status = "LOCKED"
		} else {
			si.Status = "AVAILABLE"
		}

		result.Seats = append(result.Seats, si)
	}

	return result, nil
}

func (s *SeatService) LockSeats(ctx context.Context, userID, showtimeID int64, seatIDs []int64) (*LockSeatsResult, error) {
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

	// Validate seats belong to the showtime's screen
	for _, seat := range seats {
		if seat.ScreenID != showtime.ScreenID {
			return nil, pkgerrors.InvalidArg(fmt.Sprintf("seat %d does not belong to this showtime's screen", seat.ID))
		}
	}

	expiresAt := time.Now().Add(time.Duration(s.ttlMinutes) * time.Minute)
	locks := make([]models.SeatLock, len(seatIDs))
	for i, seatID := range seatIDs {
		locks[i] = models.SeatLock{
			SeatID:     uint(seatID),
			ShowtimeID: uint(showtimeID),
			UserID:     uint(userID),
			ExpiresAt:  expiresAt,
		}
	}

	if err := s.seatRepo.LockSeats(ctx, locks); err != nil {
		return nil, err
	}

	lockedSeats := make([]SeatInfo, len(seats))
	for i, seat := range seats {
		lockedSeats[i] = SeatInfo{
			ID:              int64(seat.ID),
			RowLabel:        seat.RowLabel,
			SeatNumber:      seat.SeatNumber,
			SeatTypeID:      int64(seat.SeatType.ID),
			SeatTypeName:    seat.SeatType.Name,
			PriceMultiplier: seat.SeatType.PriceMultiplier,
			Status:          "LOCKED",
			Price:           showtime.BasePrice * seat.SeatType.PriceMultiplier,
		}
	}

	return &LockSeatsResult{
		LockID:      fmt.Sprintf("%d-%d", userID, showtimeID),
		ExpiresAt:   expiresAt,
		LockedSeats: lockedSeats,
	}, nil
}

func (s *SeatService) UnlockSeats(ctx context.Context, userID, showtimeID int64, seatIDs []int64) error {
	return s.seatRepo.UnlockSeats(ctx, showtimeID, userID, seatIDs)
}
