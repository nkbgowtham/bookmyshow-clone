package service

import (
	"context"
	"time"

	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/repository"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type ShowtimeFilters = repository.ShowtimeFilters

type ShowtimeUpdate struct {
	ID        int64
	StartTime *time.Time
	BasePrice float64
	IsActive  bool
}

type ShowtimeService struct {
	showtimeRepo repository.ShowtimeRepository
	movieRepo    repository.MovieRepository
	bookingRepo  repository.BookingRepository
}

func NewShowtimeService(showtimeRepo repository.ShowtimeRepository, movieRepo repository.MovieRepository, bookingRepo repository.BookingRepository) *ShowtimeService {
	return &ShowtimeService{showtimeRepo: showtimeRepo, movieRepo: movieRepo, bookingRepo: bookingRepo}
}

func (s *ShowtimeService) ListShowtimes(ctx context.Context, filters ShowtimeFilters, page, pageSize int) ([]models.Showtime, int64, error) {
	return s.showtimeRepo.List(ctx, filters, page, pageSize)
}

func (s *ShowtimeService) GetShowtime(ctx context.Context, id int64) (*models.Showtime, error) {
	return s.showtimeRepo.GetByID(ctx, id)
}

func (s *ShowtimeService) CreateShowtime(ctx context.Context, showtime *models.Showtime) (*models.Showtime, error) {
	// Get movie to validate language and calculate end_time
	movie, err := s.movieRepo.GetByID(ctx, int64(showtime.MovieID))
	if err != nil {
		return nil, err
	}

	// Validate language is in movie_languages
	langFound := false
	for _, lang := range movie.Languages {
		if lang.ID == showtime.LanguageID {
			langFound = true
			break
		}
	}
	if !langFound {
		return nil, pkgerrors.InvalidArg("movie is not available in the specified language")
	}

	// Calculate end_time: start_time + duration + 30 min buffer
	showtime.EndTime = showtime.StartTime.
		Add(time.Duration(movie.DurationMinutes) * time.Minute).
		Add(30 * time.Minute)

	// Check for overlaps
	overlap, err := s.showtimeRepo.CheckOverlap(ctx, int64(showtime.ScreenID), showtime.StartTime, showtime.EndTime, 0)
	if err != nil {
		return nil, err
	}
	if overlap {
		return nil, pkgerrors.FailedPrecondition("showtime overlaps with an existing showtime on this screen")
	}

	if err := s.showtimeRepo.Create(ctx, showtime); err != nil {
		return nil, err
	}
	return showtime, nil
}

func (s *ShowtimeService) UpdateShowtime(ctx context.Context, update *ShowtimeUpdate) (*models.Showtime, error) {
	showtime, err := s.showtimeRepo.GetByID(ctx, update.ID)
	if err != nil {
		return nil, err
	}

	// Cannot deactivate if there are confirmed bookings
	if !update.IsActive && showtime.IsActive {
		count, err := s.bookingRepo.CountConfirmedByShowtime(ctx, int64(showtime.ID))
		if err != nil {
			return nil, err
		}
		if count > 0 {
			return nil, pkgerrors.FailedPrecondition("cannot deactivate showtime with confirmed bookings")
		}
	}
	showtime.IsActive = update.IsActive

	if update.BasePrice > 0 {
		showtime.BasePrice = update.BasePrice
	}

	if update.StartTime != nil {
		// Recalculate end_time
		movie, err := s.movieRepo.GetByID(ctx, int64(showtime.MovieID))
		if err != nil {
			return nil, err
		}

		newEndTime := (*update.StartTime).
			Add(time.Duration(movie.DurationMinutes) * time.Minute).
			Add(30 * time.Minute)

		// Check overlap (exclude self)
		overlap, err := s.showtimeRepo.CheckOverlap(ctx, int64(showtime.ScreenID), *update.StartTime, newEndTime, update.ID)
		if err != nil {
			return nil, err
		}
		if overlap {
			return nil, pkgerrors.FailedPrecondition("showtime overlaps with an existing showtime on this screen")
		}

		showtime.StartTime = *update.StartTime
		showtime.EndTime = newEndTime
	}

	if err := s.showtimeRepo.Update(ctx, showtime); err != nil {
		return nil, err
	}
	return showtime, nil
}
