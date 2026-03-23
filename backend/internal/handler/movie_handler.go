package handler

import (
	"context"
	"time"

	"google.golang.org/protobuf/types/known/timestamppb"

	moviev1 "github.com/bookmyshow/backend/gen/movie/v1"
	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/service"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type MovieHandler struct {
	moviev1.UnimplementedMovieServiceServer
	svc *service.MovieService
}

func NewMovieHandler(svc *service.MovieService) *MovieHandler {
	return &MovieHandler{svc: svc}
}

func (h *MovieHandler) ListMovies(ctx context.Context, req *moviev1.ListMoviesRequest) (*moviev1.ListMoviesResponse, error) {
	page := int(req.Page)
	if page < 1 {
		page = 1
	}
	pageSize := int(req.PageSize)
	if pageSize < 1 {
		pageSize = 20
	}
	if pageSize > 100 {
		pageSize = 100
	}

	filters := service.MovieFilters{
		CityID:     req.CityId,
		LanguageID: req.LanguageId,
		GenreID:    req.GenreId,
	}

	movies, total, err := h.svc.ListMovies(ctx, filters, page, pageSize)
	if err != nil {
		return nil, err
	}

	protoMovies := make([]*moviev1.Movie, len(movies))
	for i, m := range movies {
		protoMovies[i] = toProtoMovie(&m)
	}

	return &moviev1.ListMoviesResponse{
		Movies:     protoMovies,
		TotalCount: int32(total),
		Page:       int32(page),
		PageSize:   int32(pageSize),
	}, nil
}

func (h *MovieHandler) GetMovie(ctx context.Context, req *moviev1.GetMovieRequest) (*moviev1.GetMovieResponse, error) {
	if req.Id <= 0 {
		return nil, pkgerrors.InvalidArg("invalid movie id")
	}

	movie, err := h.svc.GetMovie(ctx, req.Id)
	if err != nil {
		return nil, err
	}

	return &moviev1.GetMovieResponse{Movie: toProtoMovie(movie)}, nil
}

func (h *MovieHandler) SearchMovies(ctx context.Context, req *moviev1.SearchMoviesRequest) (*moviev1.SearchMoviesResponse, error) {
	if len(req.Query) < 2 {
		return nil, pkgerrors.InvalidArg("query must be at least 2 characters")
	}

	page := int(req.Page)
	if page < 1 {
		page = 1
	}
	pageSize := int(req.PageSize)
	if pageSize < 1 {
		pageSize = 20
	}

	movies, total, err := h.svc.SearchMovies(ctx, req.Query, page, pageSize)
	if err != nil {
		return nil, err
	}

	protoMovies := make([]*moviev1.Movie, len(movies))
	for i, m := range movies {
		protoMovies[i] = toProtoMovie(&m)
	}

	return &moviev1.SearchMoviesResponse{
		Movies:     protoMovies,
		TotalCount: int32(total),
	}, nil
}

func (h *MovieHandler) CreateMovie(ctx context.Context, req *moviev1.CreateMovieRequest) (*moviev1.CreateMovieResponse, error) {
	if req.Title == "" {
		return nil, pkgerrors.InvalidArg("title is required")
	}
	if req.DurationMinutes <= 0 {
		return nil, pkgerrors.InvalidArg("duration_minutes must be positive")
	}
	if len(req.LanguageIds) == 0 {
		return nil, pkgerrors.InvalidArg("at least one language_id is required")
	}

	releaseDate, err := time.Parse("2006-01-02", req.ReleaseDate)
	if err != nil {
		return nil, pkgerrors.InvalidArg("invalid release_date format, expected YYYY-MM-DD")
	}

	movie := &models.Movie{
		Title:           req.Title,
		DurationMinutes: uint(req.DurationMinutes),
		ReleaseDate:     releaseDate,
		IsActive:        true,
	}
	if req.Description != "" {
		movie.Description = &req.Description
	}
	if req.Rating > 0 {
		movie.Rating = &req.Rating
	}

	result, err := h.svc.CreateMovie(ctx, movie, req.LanguageIds, req.GenreIds)
	if err != nil {
		return nil, err
	}

	return &moviev1.CreateMovieResponse{Movie: toProtoMovie(result)}, nil
}

func (h *MovieHandler) UpdateMovie(ctx context.Context, req *moviev1.UpdateMovieRequest) (*moviev1.UpdateMovieResponse, error) {
	if req.Id <= 0 {
		return nil, pkgerrors.InvalidArg("invalid movie id")
	}

	releaseDate, err := time.Parse("2006-01-02", req.ReleaseDate)
	if err != nil {
		return nil, pkgerrors.InvalidArg("invalid release_date format, expected YYYY-MM-DD")
	}

	movie := &models.Movie{
		Title:           req.Title,
		DurationMinutes: uint(req.DurationMinutes),
		ReleaseDate:     releaseDate,
	}
	movie.ID = uint(req.Id)
	if req.Description != "" {
		movie.Description = &req.Description
	}
	if req.Rating > 0 {
		movie.Rating = &req.Rating
	}

	result, err := h.svc.UpdateMovie(ctx, movie, req.LanguageIds, req.GenreIds)
	if err != nil {
		return nil, err
	}

	return &moviev1.UpdateMovieResponse{Movie: toProtoMovie(result)}, nil
}

func (h *MovieHandler) DeleteMovie(ctx context.Context, req *moviev1.DeleteMovieRequest) (*moviev1.DeleteMovieResponse, error) {
	if req.Id <= 0 {
		return nil, pkgerrors.InvalidArg("invalid movie id")
	}

	if err := h.svc.DeleteMovie(ctx, req.Id); err != nil {
		return nil, err
	}

	return &moviev1.DeleteMovieResponse{}, nil
}

func (h *MovieHandler) AddMovieImage(ctx context.Context, req *moviev1.AddMovieImageRequest) (*moviev1.AddMovieImageResponse, error) {
	if req.MovieId <= 0 || req.Url == "" {
		return nil, pkgerrors.InvalidArg("movie_id and url are required")
	}

	img := &models.MovieImage{
		MovieID:      uint(req.MovieId),
		URL:          req.Url,
		ImageType:    req.ImageType,
		DisplayOrder: uint(req.DisplayOrder),
	}

	result, err := h.svc.AddMovieImage(ctx, img)
	if err != nil {
		return nil, err
	}

	return &moviev1.AddMovieImageResponse{
		Image: &moviev1.MovieImage{
			Id:           int64(result.ID),
			Url:          result.URL,
			ImageType:    result.ImageType,
			DisplayOrder: int32(result.DisplayOrder),
		},
	}, nil
}

func (h *MovieHandler) DeleteMovieImage(ctx context.Context, req *moviev1.DeleteMovieImageRequest) (*moviev1.DeleteMovieImageResponse, error) {
	if req.MovieId <= 0 || req.ImageId <= 0 {
		return nil, pkgerrors.InvalidArg("movie_id and image_id are required")
	}

	if err := h.svc.DeleteMovieImage(ctx, req.MovieId, req.ImageId); err != nil {
		return nil, err
	}

	return &moviev1.DeleteMovieImageResponse{}, nil
}

func toProtoMovie(m *models.Movie) *moviev1.Movie {
	pm := &moviev1.Movie{
		Id:              int64(m.ID),
		Title:           m.Title,
		DurationMinutes: int32(m.DurationMinutes),
		ReleaseDate:     m.ReleaseDate.Format("2006-01-02"),
		IsActive:        m.IsActive,
		CreatedAt:       timestamppb.New(m.CreatedAt),
		UpdatedAt:       timestamppb.New(m.UpdatedAt),
	}
	if m.Description != nil {
		pm.Description = *m.Description
	}
	if m.Rating != nil {
		pm.Rating = *m.Rating
	}
	for _, lang := range m.Languages {
		pm.Languages = append(pm.Languages, &moviev1.Language{
			Id:   int64(lang.ID),
			Name: lang.Name,
			Code: lang.Code,
		})
	}
	for _, img := range m.Images {
		pm.Images = append(pm.Images, &moviev1.MovieImage{
			Id:           int64(img.ID),
			Url:          img.URL,
			ImageType:    img.ImageType,
			DisplayOrder: int32(img.DisplayOrder),
		})
	}
	for _, g := range m.Genres {
		pm.Genres = append(pm.Genres, &moviev1.Genre{
			Id:   int64(g.ID),
			Name: g.Name,
		})
	}
	return pm
}
