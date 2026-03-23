package service

import (
	"context"
	"time"

	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/repository"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type MovieFilters = repository.MovieFilters

type MovieService struct {
	movieRepo    repository.MovieRepository
	showtimeRepo repository.ShowtimeRepository
}

func NewMovieService(movieRepo repository.MovieRepository, showtimeRepo repository.ShowtimeRepository) *MovieService {
	return &MovieService{movieRepo: movieRepo, showtimeRepo: showtimeRepo}
}

func (s *MovieService) ListMovies(ctx context.Context, filters MovieFilters, page, pageSize int) ([]models.Movie, int64, error) {
	return s.movieRepo.List(ctx, filters, page, pageSize)
}

func (s *MovieService) GetMovie(ctx context.Context, id int64) (*models.Movie, error) {
	return s.movieRepo.GetByID(ctx, id)
}

func (s *MovieService) SearchMovies(ctx context.Context, query string, page, pageSize int) ([]models.Movie, int64, error) {
	return s.movieRepo.Search(ctx, query, page, pageSize)
}

func (s *MovieService) CreateMovie(ctx context.Context, movie *models.Movie, languageIDs, genreIDs []int64) (*models.Movie, error) {
	if err := s.movieRepo.Create(ctx, movie, languageIDs, genreIDs); err != nil {
		return nil, err
	}
	return s.movieRepo.GetByID(ctx, int64(movie.ID))
}

func (s *MovieService) UpdateMovie(ctx context.Context, movie *models.Movie, languageIDs, genreIDs []int64) (*models.Movie, error) {
	existing, err := s.movieRepo.GetByID(ctx, int64(movie.ID))
	if err != nil {
		return nil, err
	}

	existing.Title = movie.Title
	existing.DurationMinutes = movie.DurationMinutes
	existing.ReleaseDate = movie.ReleaseDate
	if movie.Description != nil {
		existing.Description = movie.Description
	}
	if movie.Rating != nil {
		existing.Rating = movie.Rating
	}

	if err := s.movieRepo.Update(ctx, existing, languageIDs, genreIDs); err != nil {
		return nil, err
	}
	return s.movieRepo.GetByID(ctx, int64(movie.ID))
}

func (s *MovieService) DeleteMovie(ctx context.Context, id int64) error {
	// Check no future active showtimes
	filters := repository.ShowtimeFilters{MovieID: id}
	showtimes, total, err := s.showtimeRepo.List(ctx, filters, 1, 1)
	_ = showtimes
	if err != nil {
		return err
	}
	if total > 0 {
		return pkgerrors.FailedPrecondition("movie has active future showtimes and cannot be deleted")
	}

	return s.movieRepo.SoftDelete(ctx, id)
}

func (s *MovieService) AddMovieImage(ctx context.Context, image *models.MovieImage) (*models.MovieImage, error) {
	// Validate image type
	validTypes := map[string]bool{"POSTER": true, "BANNER": true, "THUMBNAIL": true, "STILL": true}
	if !validTypes[image.ImageType] {
		return nil, pkgerrors.InvalidArg("image_type must be one of POSTER, BANNER, THUMBNAIL, STILL")
	}

	// Check movie exists
	if _, err := s.movieRepo.GetByID(ctx, int64(image.MovieID)); err != nil {
		return nil, err
	}

	if err := s.movieRepo.AddImage(ctx, image); err != nil {
		return nil, err
	}
	image.CreatedAt = time.Now()
	return image, nil
}

func (s *MovieService) DeleteMovieImage(ctx context.Context, movieID, imageID int64) error {
	return s.movieRepo.DeleteImage(ctx, movieID, imageID)
}
