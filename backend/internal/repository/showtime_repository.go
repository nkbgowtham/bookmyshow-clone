package repository

import (
	"context"
	"errors"
	"time"

	"gorm.io/gorm"

	"github.com/bookmyshow/backend/internal/models"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type showtimeRepository struct {
	db *gorm.DB
}

func NewShowtimeRepository(db *gorm.DB) ShowtimeRepository {
	return &showtimeRepository{db: db}
}

func (r *showtimeRepository) List(ctx context.Context, filters ShowtimeFilters, page, pageSize int) ([]models.Showtime, int64, error) {
	q := r.db.WithContext(ctx).Model(&models.Showtime{}).
		Joins("JOIN screens ON screens.id = showtimes.screen_id").
		Joins("JOIN theatres ON theatres.id = screens.theatre_id").
		Where("showtimes.is_active = 1 AND showtimes.start_time > ?", time.Now())

	if filters.MovieID > 0 {
		q = q.Where("showtimes.movie_id = ?", filters.MovieID)
	}
	if filters.LanguageID > 0 {
		q = q.Where("showtimes.language_id = ?", filters.LanguageID)
	}
	if filters.CityID > 0 {
		q = q.Where("theatres.city_id = ?", filters.CityID)
	}
	if filters.TheatreID > 0 {
		q = q.Where("theatres.id = ?", filters.TheatreID)
	}
	if filters.Date != "" {
		q = q.Where("DATE(showtimes.start_time) = ?", filters.Date)
	}

	var total int64
	if err := q.Count(&total).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	var showtimes []models.Showtime
	offset := (page - 1) * pageSize
	if err := q.
		Preload("Movie").
		Preload("Movie.Images").
		Preload("Screen").
		Preload("Screen.Theatre").
		Preload("Language").
		Offset(offset).Limit(pageSize).
		Find(&showtimes).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	return showtimes, total, nil
}

func (r *showtimeRepository) GetByID(ctx context.Context, id int64) (*models.Showtime, error) {
	var showtime models.Showtime
	if err := r.db.WithContext(ctx).
		Preload("Movie").
		Preload("Movie.Images").
		Preload("Screen").
		Preload("Screen.Theatre").
		Preload("Language").
		First(&showtime, id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, pkgerrors.NotFound("showtime not found")
		}
		return nil, pkgerrors.Internal(err)
	}
	return &showtime, nil
}

func (r *showtimeRepository) Create(ctx context.Context, s *models.Showtime) error {
	if err := r.db.WithContext(ctx).Create(s).Error; err != nil {
		return pkgerrors.Internal(err)
	}
	if err := r.db.WithContext(ctx).
		Preload("Movie").
		Preload("Movie.Images").
		Preload("Screen").
		Preload("Screen.Theatre").
		Preload("Language").
		First(s, s.ID).Error; err != nil {
		return pkgerrors.Internal(err)
	}
	return nil
}

func (r *showtimeRepository) Update(ctx context.Context, s *models.Showtime) error {
	if err := r.db.WithContext(ctx).Save(s).Error; err != nil {
		return pkgerrors.Internal(err)
	}
	if err := r.db.WithContext(ctx).
		Preload("Movie").
		Preload("Movie.Images").
		Preload("Screen").
		Preload("Screen.Theatre").
		Preload("Language").
		First(s, s.ID).Error; err != nil {
		return pkgerrors.Internal(err)
	}
	return nil
}

func (r *showtimeRepository) CheckOverlap(ctx context.Context, screenID int64, start, end time.Time, excludeID int64) (bool, error) {
	var count int64
	q := r.db.WithContext(ctx).Model(&models.Showtime{}).
		Where("screen_id = ? AND is_active = 1 AND NOT (end_time <= ? OR start_time >= ?)",
			screenID, start, end)
	if excludeID > 0 {
		q = q.Where("id != ?", excludeID)
	}
	if err := q.Count(&count).Error; err != nil {
		return false, pkgerrors.Internal(err)
	}
	return count > 0, nil
}
