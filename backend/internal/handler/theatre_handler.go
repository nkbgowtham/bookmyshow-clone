package handler

import (
	"context"

	"google.golang.org/protobuf/types/known/timestamppb"

	theatrev1 "github.com/bookmyshow/backend/gen/theatre/v1"
	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/service"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type TheatreHandler struct {
	theatrev1.UnimplementedTheatreServiceServer
	svc *service.TheatreService
}

func NewTheatreHandler(svc *service.TheatreService) *TheatreHandler {
	return &TheatreHandler{svc: svc}
}

func (h *TheatreHandler) ListTheatres(ctx context.Context, req *theatrev1.ListTheatresRequest) (*theatrev1.ListTheatresResponse, error) {
	page := int(req.Page)
	if page < 1 {
		page = 1
	}
	pageSize := int(req.PageSize)
	if pageSize < 1 {
		pageSize = 20
	}

	theatres, total, err := h.svc.ListTheatres(ctx, req.CityId, page, pageSize)
	if err != nil {
		return nil, err
	}

	protoTheatres := make([]*theatrev1.Theatre, len(theatres))
	for i, t := range theatres {
		protoTheatres[i] = toProtoTheatre(&t)
	}

	return &theatrev1.ListTheatresResponse{
		Theatres:   protoTheatres,
		TotalCount: int32(total),
	}, nil
}

func (h *TheatreHandler) GetTheatre(ctx context.Context, req *theatrev1.GetTheatreRequest) (*theatrev1.GetTheatreResponse, error) {
	if req.Id <= 0 {
		return nil, pkgerrors.InvalidArg("invalid theatre id")
	}

	theatre, err := h.svc.GetTheatre(ctx, req.Id)
	if err != nil {
		return nil, err
	}

	return &theatrev1.GetTheatreResponse{Theatre: toProtoTheatre(theatre)}, nil
}

func (h *TheatreHandler) CreateTheatre(ctx context.Context, req *theatrev1.CreateTheatreRequest) (*theatrev1.CreateTheatreResponse, error) {
	if req.Name == "" || req.CityId <= 0 || req.Address == "" {
		return nil, pkgerrors.InvalidArg("name, city_id and address are required")
	}

	theatre := &models.Theatre{
		Name:     req.Name,
		CityID:   uint(req.CityId),
		Address:  req.Address,
		IsActive: true,
	}

	result, err := h.svc.CreateTheatre(ctx, theatre)
	if err != nil {
		return nil, err
	}

	return &theatrev1.CreateTheatreResponse{Theatre: toProtoTheatre(result)}, nil
}

func (h *TheatreHandler) UpdateTheatre(ctx context.Context, req *theatrev1.UpdateTheatreRequest) (*theatrev1.UpdateTheatreResponse, error) {
	if req.Id <= 0 {
		return nil, pkgerrors.InvalidArg("invalid theatre id")
	}

	theatre := &models.Theatre{
		Name:     req.Name,
		CityID:   uint(req.CityId),
		Address:  req.Address,
		IsActive: req.IsActive,
	}
	theatre.ID = uint(req.Id)

	result, err := h.svc.UpdateTheatre(ctx, theatre)
	if err != nil {
		return nil, err
	}

	return &theatrev1.UpdateTheatreResponse{Theatre: toProtoTheatre(result)}, nil
}

func (h *TheatreHandler) ListScreens(ctx context.Context, req *theatrev1.ListScreensRequest) (*theatrev1.ListScreensResponse, error) {
	if req.TheatreId <= 0 {
		return nil, pkgerrors.InvalidArg("theatre_id is required")
	}

	screens, err := h.svc.ListScreens(ctx, req.TheatreId)
	if err != nil {
		return nil, err
	}

	protoScreens := make([]*theatrev1.Screen, len(screens))
	for i, s := range screens {
		protoScreens[i] = toProtoScreen(&s)
	}

	return &theatrev1.ListScreensResponse{Screens: protoScreens}, nil
}

func (h *TheatreHandler) CreateScreen(ctx context.Context, req *theatrev1.CreateScreenRequest) (*theatrev1.CreateScreenResponse, error) {
	if req.TheatreId <= 0 || req.Name == "" || req.SeatTemplateId <= 0 {
		return nil, pkgerrors.InvalidArg("theatre_id, name and seat_template_id are required")
	}

	screen := &models.Screen{
		TheatreID:      uint(req.TheatreId),
		Name:           req.Name,
		SeatTemplateID: uint(req.SeatTemplateId),
	}

	result, err := h.svc.CreateScreen(ctx, screen)
	if err != nil {
		return nil, err
	}

	return &theatrev1.CreateScreenResponse{Screen: toProtoScreen(result)}, nil
}

func (h *TheatreHandler) CreateSeatTemplate(ctx context.Context, req *theatrev1.CreateSeatTemplateRequest) (*theatrev1.CreateSeatTemplateResponse, error) {
	if req.Name == "" || req.LayoutConfig == "" {
		return nil, pkgerrors.InvalidArg("name and layout_config are required")
	}

	tmpl := &models.SeatTemplate{
		Name:         req.Name,
		LayoutConfig: req.LayoutConfig,
	}

	result, err := h.svc.CreateSeatTemplate(ctx, tmpl)
	if err != nil {
		return nil, err
	}

	return &theatrev1.CreateSeatTemplateResponse{Template: toProtoSeatTemplate(result)}, nil
}

func (h *TheatreHandler) ListSeatTemplates(ctx context.Context, req *theatrev1.ListSeatTemplatesRequest) (*theatrev1.ListSeatTemplatesResponse, error) {
	templates, err := h.svc.ListSeatTemplates(ctx)
	if err != nil {
		return nil, err
	}

	protoTemplates := make([]*theatrev1.SeatTemplate, len(templates))
	for i, t := range templates {
		protoTemplates[i] = toProtoSeatTemplate(&t)
	}

	return &theatrev1.ListSeatTemplatesResponse{Templates: protoTemplates}, nil
}

func toProtoTheatre(t *models.Theatre) *theatrev1.Theatre {
	pt := &theatrev1.Theatre{
		Id:       int64(t.ID),
		Name:     t.Name,
		Address:  t.Address,
		IsActive: t.IsActive,
		City: &theatrev1.City{
			Id:    int64(t.City.ID),
			Name:  t.City.Name,
			State: t.City.State,
		},
		CreatedAt: timestamppb.New(t.CreatedAt),
	}
	for _, s := range t.Screens {
		pt.Screens = append(pt.Screens, toProtoScreen(&s))
	}
	return pt
}

func toProtoScreen(s *models.Screen) *theatrev1.Screen {
	return &theatrev1.Screen{
		Id:             int64(s.ID),
		TheatreId:      int64(s.TheatreID),
		Name:           s.Name,
		SeatTemplateId: int64(s.SeatTemplateID),
		TotalSeats:     int32(s.TotalSeats),
		CreatedAt:      timestamppb.New(s.CreatedAt),
	}
}

func toProtoSeatTemplate(t *models.SeatTemplate) *theatrev1.SeatTemplate {
	return &theatrev1.SeatTemplate{
		Id:           int64(t.ID),
		Name:         t.Name,
		TotalSeats:   int32(t.TotalSeats),
		LayoutConfig: t.LayoutConfig,
		CreatedAt:    timestamppb.New(t.CreatedAt),
	}
}
