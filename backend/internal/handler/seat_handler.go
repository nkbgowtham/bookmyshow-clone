package handler

import (
	"context"
	"sort"

	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/types/known/timestamppb"

	seatv1 "github.com/bookmyshow/backend/gen/seat/v1"
	"github.com/bookmyshow/backend/internal/interceptor"
	"github.com/bookmyshow/backend/internal/service"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type SeatHandler struct {
	seatv1.UnimplementedSeatServiceServer
	svc *service.SeatService
}

func NewSeatHandler(svc *service.SeatService) *SeatHandler {
	return &SeatHandler{svc: svc}
}

func (h *SeatHandler) GetSeatMap(ctx context.Context, req *seatv1.GetSeatMapRequest) (*seatv1.GetSeatMapResponse, error) {
	if req.ShowtimeId <= 0 {
		return nil, pkgerrors.InvalidArg("showtime_id is required")
	}

	seatMap, err := h.svc.GetSeatMap(ctx, req.ShowtimeId)
	if err != nil {
		return nil, err
	}

	rowMap := make(map[string][]*seatv1.SeatInfo)
	for _, si := range seatMap.Seats {
		rowMap[si.RowLabel] = append(rowMap[si.RowLabel], &seatv1.SeatInfo{
			Id:         si.ID,
			RowLabel:   si.RowLabel,
			SeatNumber: int32(si.SeatNumber),
			SeatType: &seatv1.SeatType{
				Id:              si.SeatTypeID,
				Name:            si.SeatTypeName,
				PriceMultiplier: si.PriceMultiplier,
			},
			Status: toProtoSeatStatus(si.Status),
			Price:  si.Price,
		})
	}

	rows := make([]*seatv1.SeatRow, 0, len(rowMap))
	for label, seats := range rowMap {
		sort.Slice(seats, func(i, j int) bool {
			return seats[i].SeatNumber < seats[j].SeatNumber
		})
		rows = append(rows, &seatv1.SeatRow{
			RowLabel: label,
			Seats:    seats,
		})
	}
	sort.Slice(rows, func(i, j int) bool {
		return rows[i].RowLabel < rows[j].RowLabel
	})

	return &seatv1.GetSeatMapResponse{
		ShowtimeId: req.ShowtimeId,
		ScreenName: seatMap.ScreenName,
		Rows:       rows,
	}, nil
}

func (h *SeatHandler) LockSeats(ctx context.Context, req *seatv1.LockSeatsRequest) (*seatv1.LockSeatsResponse, error) {
	userID, ok := interceptor.UserIDFromContext(ctx)
	if !ok {
		return nil, status.Error(codes.Unauthenticated, "not authenticated")
	}

	if req.ShowtimeId <= 0 {
		return nil, pkgerrors.InvalidArg("showtime_id is required")
	}
	if len(req.SeatIds) == 0 {
		return nil, pkgerrors.InvalidArg("seat_ids cannot be empty")
	}
	if len(req.SeatIds) > 10 {
		return nil, pkgerrors.InvalidArg("cannot lock more than 10 seats at once")
	}

	result, err := h.svc.LockSeats(ctx, userID, req.ShowtimeId, req.SeatIds)
	if err != nil {
		return nil, err
	}

	lockedSeats := make([]*seatv1.SeatInfo, len(result.LockedSeats))
	for i, si := range result.LockedSeats {
		lockedSeats[i] = &seatv1.SeatInfo{
			Id:         si.ID,
			RowLabel:   si.RowLabel,
			SeatNumber: int32(si.SeatNumber),
			SeatType: &seatv1.SeatType{
				Id:              si.SeatTypeID,
				Name:            si.SeatTypeName,
				PriceMultiplier: si.PriceMultiplier,
			},
			Status: seatv1.SeatStatus_SEAT_STATUS_LOCKED,
			Price:  si.Price,
		}
	}

	return &seatv1.LockSeatsResponse{
		LockId:      result.LockID,
		ExpiresAt:   timestamppb.New(result.ExpiresAt),
		LockedSeats: lockedSeats,
	}, nil
}

func (h *SeatHandler) UnlockSeats(ctx context.Context, req *seatv1.UnlockSeatsRequest) (*seatv1.UnlockSeatsResponse, error) {
	userID, ok := interceptor.UserIDFromContext(ctx)
	if !ok {
		return nil, status.Error(codes.Unauthenticated, "not authenticated")
	}

	if req.ShowtimeId <= 0 {
		return nil, pkgerrors.InvalidArg("showtime_id is required")
	}

	if err := h.svc.UnlockSeats(ctx, userID, req.ShowtimeId, req.SeatIds); err != nil {
		return nil, err
	}

	return &seatv1.UnlockSeatsResponse{}, nil
}

func toProtoSeatStatus(s string) seatv1.SeatStatus {
	switch s {
	case "LOCKED":
		return seatv1.SeatStatus_SEAT_STATUS_LOCKED
	case "BOOKED":
		return seatv1.SeatStatus_SEAT_STATUS_BOOKED
	default:
		return seatv1.SeatStatus_SEAT_STATUS_AVAILABLE
	}
}
