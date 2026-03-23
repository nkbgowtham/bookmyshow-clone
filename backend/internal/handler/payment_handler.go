package handler

import (
	"context"

	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/types/known/timestamppb"

	paymentv1 "github.com/bookmyshow/backend/gen/payment/v1"
	"github.com/bookmyshow/backend/internal/interceptor"
	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/service"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type PaymentHandler struct {
	paymentv1.UnimplementedPaymentServiceServer
	svc *service.PaymentService
}

func NewPaymentHandler(svc *service.PaymentService) *PaymentHandler {
	return &PaymentHandler{svc: svc}
}

func (h *PaymentHandler) InitiatePayment(ctx context.Context, req *paymentv1.InitiatePaymentRequest) (*paymentv1.InitiatePaymentResponse, error) {
	userID, ok := interceptor.UserIDFromContext(ctx)
	if !ok {
		return nil, status.Error(codes.Unauthenticated, "not authenticated")
	}

	if req.BookingId <= 0 {
		return nil, pkgerrors.InvalidArg("booking_id is required")
	}

	payment, paymentURL, err := h.svc.InitiatePayment(ctx, req.BookingId, userID)
	if err != nil {
		return nil, err
	}

	return &paymentv1.InitiatePaymentResponse{
		Payment:    toProtoPayment(payment),
		PaymentUrl: paymentURL,
	}, nil
}

func (h *PaymentHandler) PaymentCallback(ctx context.Context, req *paymentv1.PaymentCallbackRequest) (*paymentv1.PaymentCallbackResponse, error) {
	if req.GatewayRef == "" || req.Status == "" {
		return nil, pkgerrors.InvalidArg("gateway_ref and status are required")
	}

	err := h.svc.PaymentCallback(ctx, req.GatewayRef, req.Status, req.TransactionId)
	if err != nil {
		return nil, err
	}

	return &paymentv1.PaymentCallbackResponse{Success: true}, nil
}

func (h *PaymentHandler) GetPaymentStatus(ctx context.Context, req *paymentv1.GetPaymentStatusRequest) (*paymentv1.GetPaymentStatusResponse, error) {
	userID, ok := interceptor.UserIDFromContext(ctx)
	if !ok {
		return nil, status.Error(codes.Unauthenticated, "not authenticated")
	}

	if req.BookingId <= 0 {
		return nil, pkgerrors.InvalidArg("booking_id is required")
	}

	role, _ := interceptor.RoleFromContext(ctx)
	payment, err := h.svc.GetPaymentStatus(ctx, req.BookingId, userID, role == "ADMIN")
	if err != nil {
		return nil, err
	}

	return &paymentv1.GetPaymentStatusResponse{Payment: toProtoPayment(payment)}, nil
}

func toProtoPayment(p *models.Payment) *paymentv1.Payment {
	pp := &paymentv1.Payment{
		Id:        int64(p.ID),
		BookingId: int64(p.BookingID),
		Amount:    p.Amount,
		Status:    p.Status,
		CreatedAt: timestamppb.New(p.CreatedAt),
		UpdatedAt: timestamppb.New(p.UpdatedAt),
	}
	if p.GatewayRef != nil {
		pp.GatewayRef = *p.GatewayRef
	}
	return pp
}

// ensure service.PaymentService is used
var _ = (*service.PaymentService)(nil)
