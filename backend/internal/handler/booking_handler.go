package handler

import (
	"context"

	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/types/known/timestamppb"

	bookingv1 "github.com/bookmyshow/backend/gen/booking/v1"
	"github.com/bookmyshow/backend/internal/interceptor"
	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/service"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type BookingHandler struct {
	bookingv1.UnimplementedBookingServiceServer
	svc *service.BookingService
}

func NewBookingHandler(svc *service.BookingService) *BookingHandler {
	return &BookingHandler{svc: svc}
}

func (h *BookingHandler) CreateBooking(ctx context.Context, req *bookingv1.CreateBookingRequest) (*bookingv1.CreateBookingResponse, error) {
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

	booking, err := h.svc.CreateBooking(ctx, userID, req.ShowtimeId, req.SeatIds)
	if err != nil {
		return nil, err
	}

	return &bookingv1.CreateBookingResponse{Booking: toProtoBooking(booking)}, nil
}

func (h *BookingHandler) GetBooking(ctx context.Context, req *bookingv1.GetBookingRequest) (*bookingv1.GetBookingResponse, error) {
	userID, ok := interceptor.UserIDFromContext(ctx)
	if !ok {
		return nil, status.Error(codes.Unauthenticated, "not authenticated")
	}

	if req.Id <= 0 {
		return nil, pkgerrors.InvalidArg("invalid booking id")
	}

	role, _ := interceptor.RoleFromContext(ctx)
	booking, err := h.svc.GetBooking(ctx, req.Id, userID, role == "ADMIN")
	if err != nil {
		return nil, err
	}

	return &bookingv1.GetBookingResponse{Booking: toProtoBooking(booking)}, nil
}

func (h *BookingHandler) ListUserBookings(ctx context.Context, req *bookingv1.ListUserBookingsRequest) (*bookingv1.ListUserBookingsResponse, error) {
	userID, ok := interceptor.UserIDFromContext(ctx)
	if !ok {
		return nil, status.Error(codes.Unauthenticated, "not authenticated")
	}

	page := int(req.Page)
	if page < 1 {
		page = 1
	}
	pageSize := int(req.PageSize)
	if pageSize < 1 {
		pageSize = 20
	}

	bookings, total, err := h.svc.ListUserBookings(ctx, userID, page, pageSize)
	if err != nil {
		return nil, err
	}

	protoBookings := make([]*bookingv1.Booking, len(bookings))
	for i, b := range bookings {
		protoBookings[i] = toProtoBooking(&b)
	}

	return &bookingv1.ListUserBookingsResponse{
		Bookings:   protoBookings,
		TotalCount: int32(total),
	}, nil
}

func (h *BookingHandler) CancelBooking(ctx context.Context, req *bookingv1.CancelBookingRequest) (*bookingv1.CancelBookingResponse, error) {
	userID, ok := interceptor.UserIDFromContext(ctx)
	if !ok {
		return nil, status.Error(codes.Unauthenticated, "not authenticated")
	}

	if req.Id <= 0 {
		return nil, pkgerrors.InvalidArg("invalid booking id")
	}

	role, _ := interceptor.RoleFromContext(ctx)
	booking, err := h.svc.CancelBooking(ctx, req.Id, userID, role == "ADMIN")
	if err != nil {
		return nil, err
	}

	return &bookingv1.CancelBookingResponse{Booking: toProtoBooking(booking)}, nil
}

func toProtoBooking(b *models.Booking) *bookingv1.Booking {
	pb := &bookingv1.Booking{
		Id:          int64(b.ID),
		UserId:      int64(b.UserID),
		TotalAmount: b.TotalAmount,
		Status:      b.Status,
		BookingRef:  b.BookingRef,
		CreatedAt:   timestamppb.New(b.CreatedAt),
	}

	if b.Showtime.ID > 0 {
		pb.Showtime = &bookingv1.BookingShowtime{
			Id:          int64(b.Showtime.ID),
			MovieTitle:  b.Showtime.Movie.Title,
			ScreenName:  b.Showtime.Screen.Name,
			TheatreName: b.Showtime.Screen.Theatre.Name,
			StartTime:   timestamppb.New(b.Showtime.StartTime),
			EndTime:     timestamppb.New(b.Showtime.EndTime),
		}
	}

	for _, bs := range b.BookingSeats {
		pb.Seats = append(pb.Seats, &bookingv1.BookingSeat{
			SeatId:     int64(bs.SeatID),
			RowLabel:   bs.Seat.RowLabel,
			SeatNumber: int32(bs.Seat.SeatNumber),
			SeatType:   bs.Seat.SeatType.Name,
			Price:      bs.Price,
		})
	}

	if b.Payment != nil {
		pb.Payment = &bookingv1.BookingPayment{
			Id:         int64(b.Payment.ID),
			BookingId:  int64(b.Payment.BookingID),
			Amount:     b.Payment.Amount,
			Status:     b.Payment.Status,
			CreatedAt:  timestamppb.New(b.Payment.CreatedAt),
			UpdatedAt:  timestamppb.New(b.Payment.UpdatedAt),
		}
		if b.Payment.GatewayRef != nil {
			pb.Payment.GatewayRef = *b.Payment.GatewayRef
		}
	}

	return pb
}

// ensure service.BookingService is used
var _ = (*service.BookingService)(nil)
