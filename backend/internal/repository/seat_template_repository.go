package repository

import (
	"context"
	"errors"

	"gorm.io/gorm"

	"github.com/bookmyshow/backend/internal/models"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type seatTemplateRepository struct {
	db *gorm.DB
}

func NewSeatTemplateRepository(db *gorm.DB) SeatTemplateRepository {
	return &seatTemplateRepository{db: db}
}

func (r *seatTemplateRepository) List(ctx context.Context) ([]models.SeatTemplate, error) {
	var templates []models.SeatTemplate
	if err := r.db.WithContext(ctx).Find(&templates).Error; err != nil {
		return nil, pkgerrors.Internal(err)
	}
	return templates, nil
}

func (r *seatTemplateRepository) Create(ctx context.Context, t *models.SeatTemplate) error {
	if err := r.db.WithContext(ctx).Create(t).Error; err != nil {
		if isDuplicateKeyError(err) {
			return pkgerrors.AlreadyExists("seat template name already exists")
		}
		return pkgerrors.Internal(err)
	}
	return nil
}

func (r *seatTemplateRepository) GetByID(ctx context.Context, id int64) (*models.SeatTemplate, error) {
	var tmpl models.SeatTemplate
	if err := r.db.WithContext(ctx).First(&tmpl, id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, pkgerrors.NotFound("seat template not found")
		}
		return nil, pkgerrors.Internal(err)
	}
	return &tmpl, nil
}
