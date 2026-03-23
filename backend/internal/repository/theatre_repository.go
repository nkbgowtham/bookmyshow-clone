package repository

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"gorm.io/gorm"

	"github.com/bookmyshow/backend/internal/models"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type theatreRepository struct {
	db *gorm.DB
}

func NewTheatreRepository(db *gorm.DB) TheatreRepository {
	return &theatreRepository{db: db}
}

func (r *theatreRepository) List(ctx context.Context, cityID int64, page, pageSize int) ([]models.Theatre, int64, error) {
	q := r.db.WithContext(ctx).Model(&models.Theatre{}).Where("is_active = 1")
	if cityID > 0 {
		q = q.Where("city_id = ?", cityID)
	}

	var total int64
	if err := q.Count(&total).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	var theatres []models.Theatre
	offset := (page - 1) * pageSize
	if err := q.Preload("City").Offset(offset).Limit(pageSize).Find(&theatres).Error; err != nil {
		return nil, 0, pkgerrors.Internal(err)
	}

	return theatres, total, nil
}

func (r *theatreRepository) GetByID(ctx context.Context, id int64) (*models.Theatre, error) {
	var theatre models.Theatre
	if err := r.db.WithContext(ctx).
		Preload("City").
		Preload("Screens").
		Where("id = ?", id).
		First(&theatre).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, pkgerrors.NotFound("theatre not found")
		}
		return nil, pkgerrors.Internal(err)
	}
	return &theatre, nil
}

func (r *theatreRepository) Create(ctx context.Context, t *models.Theatre) error {
	if err := r.db.WithContext(ctx).Create(t).Error; err != nil {
		return pkgerrors.Internal(err)
	}
	// Reload with City
	if err := r.db.WithContext(ctx).Preload("City").First(t, t.ID).Error; err != nil {
		return pkgerrors.Internal(err)
	}
	return nil
}

func (r *theatreRepository) Update(ctx context.Context, t *models.Theatre) error {
	if err := r.db.WithContext(ctx).Save(t).Error; err != nil {
		return pkgerrors.Internal(err)
	}
	if err := r.db.WithContext(ctx).Preload("City").First(t, t.ID).Error; err != nil {
		return pkgerrors.Internal(err)
	}
	return nil
}

func (r *theatreRepository) ListScreens(ctx context.Context, theatreID int64) ([]models.Screen, error) {
	var screens []models.Screen
	if err := r.db.WithContext(ctx).Where("theatre_id = ?", theatreID).Find(&screens).Error; err != nil {
		return nil, pkgerrors.Internal(err)
	}
	return screens, nil
}

// LayoutZone describes a zone in the layout_config JSON.
type LayoutZone struct {
	RowStart    string `json:"row_start"`
	RowEnd      string `json:"row_end"`
	SeatsPerRow int    `json:"seats_per_row"`
	SeatTypeID  uint   `json:"seat_type_id"`
}

func (r *theatreRepository) CreateScreen(ctx context.Context, screen *models.Screen) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		// Get template to fetch layout and total_seats
		var tmpl models.SeatTemplate
		if err := tx.First(&tmpl, screen.SeatTemplateID).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return pkgerrors.NotFound("seat template not found")
			}
			return pkgerrors.Internal(err)
		}

		screen.TotalSeats = tmpl.TotalSeats
		if err := tx.Create(screen).Error; err != nil {
			if isDuplicateKeyError(err) {
				return pkgerrors.AlreadyExists("screen name already exists in this theatre")
			}
			return pkgerrors.Internal(err)
		}

		// Parse layout_config and generate seats
		var zones []LayoutZone
		if err := json.Unmarshal([]byte(tmpl.LayoutConfig), &zones); err != nil {
			return pkgerrors.InvalidArg("invalid layout_config JSON")
		}

		var seats []models.Seat
		for _, zone := range zones {
			for row := zone.RowStart[0]; row <= zone.RowEnd[0]; row++ {
				for seatNum := 1; seatNum <= zone.SeatsPerRow; seatNum++ {
					seats = append(seats, models.Seat{
						ScreenID:   screen.ID,
						RowLabel:   string(row),
						SeatNumber: uint(seatNum),
						SeatTypeID: zone.SeatTypeID,
						IsActive:   true,
					})
				}
			}
		}

		if len(seats) > 0 {
			if err := tx.CreateInBatches(seats, 500).Error; err != nil {
				return pkgerrors.Internal(fmt.Errorf("failed to create seats: %w", err))
			}
		}

		return nil
	})
}
