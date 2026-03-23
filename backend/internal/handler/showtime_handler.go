package handler

import (
	"context"

	"google.golang.org/protobuf/types/known/timestamppb"

	showtimev1 "github.com/bookmyshow/backend/gen/showtime/v1"
	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/service"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type ShowtimeHandler struct {
	showtimev1.UnimplementedShowtimeServiceServer
	svc *service.ShowtimeService
}

func NewShowtimeHandler(svc *service.ShowtimeService) *ShowtimeHandler {
	return &ShowtimeHandler{svc: svc}
}

func (h *ShowtimeHandler) ListShowtimes(ctx context.Context, req *showtimev1.ListShowtimesRequest) (*showtimev1.ListShowtimesResponse, error) {
	page := int(req.Page)
	if page < 1 {
		page = 1
	}
	pageSize := int(req.PageSize)
	if pageSize < 1 {
		pageSize = 20
	}

	filters := service.ShowtimeFilters{
		MovieID:    req.MovieId,
		CityID:     req.CityId,
		LanguageID: req.LanguageId,
		Date:       req.Date,
		TheatreID:  req.TheatreId,
	}

	showtimes, total, err := h.svc.ListShowtimes(ctx, filters, page, pageSize)
	if err != nil {
		return nil, err
	}

	protoShowtimes := make([]*showtimev1.Showtime, len(showtimes))
	for i, s := range showtimes {
		protoShowtimes[i] = toProtoShowtime(&s)
	}

	return &showtimev1.ListShowtimesResponse{
		Showtimes:  protoShowtimes,
		TotalCount: int32(total),
	}, nil
}

func (h *ShowtimeHandler) GetShowtime(ctx context.Context, req *showtimev1.GetShowtimeRequest) (*showtimev1.GetShowtimeResponse, error) {
	if req.Id <= 0 {
		return nil, pkgerrors.InvalidArg("invalid showtime id")
	}

	showtime, err := h.svc.GetShowtime(ctx, req.Id)
	if err != nil {
		return nil, err
	}

	return &showtimev1.GetShowtimeResponse{Showtime: toProtoShowtime(showtime)}, nil
}

func (h *ShowtimeHandler) CreateShowtime(ctx context.Context, req *showtimev1.CreateShowtimeRequest) (*showtimev1.CreateShowtimeResponse, error) {
	if req.MovieId <= 0 || req.ScreenId <= 0 || req.LanguageId <= 0 {
		return nil, pkgerrors.InvalidArg("movie_id, screen_id and language_id are required")
	}
	if req.StartTime == nil {
		return nil, pkgerrors.InvalidArg("start_time is required")
	}
	if req.BasePrice <= 0 {
		return nil, pkgerrors.InvalidArg("base_price must be positive")
	}

	showtime := &models.Showtime{
		MovieID:    uint(req.MovieId),
		ScreenID:   uint(req.ScreenId),
		LanguageID: uint(req.LanguageId),
		StartTime:  req.StartTime.AsTime(),
		BasePrice:  req.BasePrice,
		IsActive:   true,
	}

	result, err := h.svc.CreateShowtime(ctx, showtime)
	if err != nil {
		return nil, err
	}

	return &showtimev1.CreateShowtimeResponse{Showtime: toProtoShowtime(result)}, nil
}

func (h *ShowtimeHandler) UpdateShowtime(ctx context.Context, req *showtimev1.UpdateShowtimeRequest) (*showtimev1.UpdateShowtimeResponse, error) {
	if req.Id <= 0 {
		return nil, pkgerrors.InvalidArg("invalid showtime id")
	}

	update := &service.ShowtimeUpdate{
		ID:        req.Id,
		BasePrice: req.BasePrice,
		IsActive:  req.IsActive,
	}
	if req.StartTime != nil {
		t := req.StartTime.AsTime()
		update.StartTime = &t
	}

	result, err := h.svc.UpdateShowtime(ctx, update)
	if err != nil {
		return nil, err
	}

	return &showtimev1.UpdateShowtimeResponse{Showtime: toProtoShowtime(result)}, nil
}

func toProtoShowtime(s *models.Showtime) *showtimev1.Showtime {
	ps := &showtimev1.Showtime{
		Id:        int64(s.ID),
		BasePrice: s.BasePrice,
		IsActive:  s.IsActive,
		StartTime: timestamppb.New(s.StartTime),
		EndTime:   timestamppb.New(s.EndTime),
		CreatedAt: timestamppb.New(s.CreatedAt),
		Movie: &showtimev1.ShowtimeMovie{
			Id:              int64(s.Movie.ID),
			Title:           s.Movie.Title,
			DurationMinutes: int32(s.Movie.DurationMinutes),
		},
		Screen: &showtimev1.ShowtimeScreen{
			Id:        int64(s.Screen.ID),
			Name:      s.Screen.Name,
			TheatreId: int64(s.Screen.TheatreID),
		},
		Language: &showtimev1.ShowtimeLanguage{
			Id:   int64(s.Language.ID),
			Name: s.Language.Name,
			Code: s.Language.Code,
		},
	}
	if s.Movie.Rating != nil {
		ps.Movie.Rating = *s.Movie.Rating
	}
	for _, img := range s.Movie.Images {
		ps.Movie.Images = append(ps.Movie.Images, &showtimev1.ShowtimeMovieImage{
			Id:           int64(img.ID),
			Url:          img.URL,
			ImageType:    img.ImageType,
			DisplayOrder: int32(img.DisplayOrder),
		})
	}
	if s.Screen.Theatre.ID > 0 {
		ps.Theatre = &showtimev1.ShowtimeTheatre{
			Id:   int64(s.Screen.Theatre.ID),
			Name: s.Screen.Theatre.Name,
		}
	}
	return ps
}
