package repository

import (
	"context"
	"errors"

	"gorm.io/gorm"

	"github.com/bookmyshow/backend/internal/models"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type movieRepository struct {
	db *gorm.DB
}

func NewMovieRepository(db *gorm.DB) MovieRepository {
	return &movieRepository{db: db}
}

func (r *movieRepository) List(ctx context.Context, filters MovieFilters, page, pageSize int) ([]models.Movie, int64, error) {
	q := r.db.WithContext(ctx).Model(&models.Movie{}).Where("movies.is_active = 1 AND movies.deleted_at IS NULL")

	if filters.GenreID > 0 {
		q = q.Joins("JOIN movie_genres mg ON mg.movie_id = movies.id AND mg.genre_id = ?", filters.GenreID)
	}

	if filters.LanguageID > 0 {
		q = q.Joins("JOIN movie_languages ml ON ml.movie_id = movies.id AND ml.language_id = ?", filters.LanguageID)
	}

	if filters.CityID > 0 {
		q = q.Joins(`JOIN showtimes st ON st.movie_id = movies.id AND st.is_active = 1
			JOIN screens scr ON scr.id = st.screen_id
			JOIN theatres th ON th.id = scr.theatre_id AND th.city_id = ?`, filters.CityID)
	}

	q = q.Group("movies.id")

	var total int64
	countQ := *q
	if err := countQ.Count(&total).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	var movies []models.Movie
	offset := (page - 1) * pageSize
	if err := q.Preload("Languages").Preload("Images").Preload("Genres").
		Offset(offset).Limit(pageSize).Find(&movies).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	return movies, total, nil
}

func (r *movieRepository) GetByID(ctx context.Context, id int64) (*models.Movie, error) {
	var movie models.Movie
	if err := r.db.WithContext(ctx).
		Preload("Languages").
		Preload("Images").
		Preload("Genres").
		Where("id = ? AND deleted_at IS NULL", id).
		First(&movie).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, pkgerrors.NotFound("movie not found")
		}
		return nil, pkgerrors.Internal(err)
	}
	return &movie, nil
}

func (r *movieRepository) Search(ctx context.Context, query string, page, pageSize int) ([]models.Movie, int64, error) {
	q := r.db.WithContext(ctx).Model(&models.Movie{}).
		Where("title LIKE ? AND deleted_at IS NULL AND is_active = 1", "%"+query+"%")

	var total int64
	if err := q.Count(&total).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	var movies []models.Movie
	offset := (page - 1) * pageSize
	if err := q.Preload("Languages").Preload("Images").Preload("Genres").
		Offset(offset).Limit(pageSize).Find(&movies).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	return movies, total, nil
}

func (r *movieRepository) Create(ctx context.Context, movie *models.Movie, languageIDs, genreIDs []int64) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(movie).Error; err != nil {
			if isDuplicateKeyError(err) {
				return pkgerrors.AlreadyExists("movie already exists")
			}
			return pkgerrors.Internal(err)
		}

		for _, langID := range languageIDs {
			ml := models.MovieLanguage{MovieID: movie.ID, LanguageID: uint(langID)}
			if err := tx.Create(&ml).Error; err != nil {
				return pkgerrors.Internal(err)
			}
		}

		for _, genreID := range genreIDs {
			mg := models.MovieGenre{MovieID: movie.ID, GenreID: uint(genreID)}
			if err := tx.Create(&mg).Error; err != nil {
				return pkgerrors.Internal(err)
			}
		}

		return nil
	})
}

func (r *movieRepository) Update(ctx context.Context, movie *models.Movie, languageIDs, genreIDs []int64) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Save(movie).Error; err != nil {
			return pkgerrors.Internal(err)
		}

		// Replace language associations
		if err := tx.Where("movie_id = ?", movie.ID).Delete(&models.MovieLanguage{}).Error; err != nil {
			return pkgerrors.Internal(err)
		}
		for _, langID := range languageIDs {
			ml := models.MovieLanguage{MovieID: movie.ID, LanguageID: uint(langID)}
			if err := tx.Create(&ml).Error; err != nil {
				return pkgerrors.Internal(err)
			}
		}

		// Replace genre associations
		if err := tx.Where("movie_id = ?", movie.ID).Delete(&models.MovieGenre{}).Error; err != nil {
			return pkgerrors.Internal(err)
		}
		for _, genreID := range genreIDs {
			mg := models.MovieGenre{MovieID: movie.ID, GenreID: uint(genreID)}
			if err := tx.Create(&mg).Error; err != nil {
				return pkgerrors.Internal(err)
			}
		}

		return nil
	})
}

func (r *movieRepository) SoftDelete(ctx context.Context, id int64) error {
	result := r.db.WithContext(ctx).Model(&models.Movie{}).
		Where("id = ? AND deleted_at IS NULL", id).
		Updates(map[string]interface{}{
			"is_active":  false,
			"deleted_at": gorm.Expr("NOW(3)"),
		})
	if result.Error != nil {
		return pkgerrors.Internal(result.Error)
	}
	if result.RowsAffected == 0 {
		return pkgerrors.NotFound("movie not found")
	}
	return nil
}

func (r *movieRepository) AddImage(ctx context.Context, image *models.MovieImage) error {
	if err := r.db.WithContext(ctx).Create(image).Error; err != nil {
		return pkgerrors.Internal(err)
	}
	return nil
}

func (r *movieRepository) DeleteImage(ctx context.Context, movieID, imageID int64) error {
	result := r.db.WithContext(ctx).
		Where("id = ? AND movie_id = ?", imageID, movieID).
		Delete(&models.MovieImage{})
	if result.Error != nil {
		return pkgerrors.Internal(result.Error)
	}
	if result.RowsAffected == 0 {
		return pkgerrors.NotFound("image not found")
	}
	return nil
}
