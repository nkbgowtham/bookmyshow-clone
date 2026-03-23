package service

import (
	"context"
	"encoding/json"

	"github.com/bookmyshow/backend/internal/models"
	"github.com/bookmyshow/backend/internal/repository"
	pkgerrors "github.com/bookmyshow/backend/pkg/errors"
)

type TheatreService struct {
	theatreRepo      repository.TheatreRepository
	seatTemplateRepo repository.SeatTemplateRepository
}

func NewTheatreService(theatreRepo repository.TheatreRepository, seatTemplateRepo repository.SeatTemplateRepository) *TheatreService {
	return &TheatreService{theatreRepo: theatreRepo, seatTemplateRepo: seatTemplateRepo}
}

func (s *TheatreService) ListTheatres(ctx context.Context, cityID int64, page, pageSize int) ([]models.Theatre, int64, error) {
	return s.theatreRepo.List(ctx, cityID, page, pageSize)
}

func (s *TheatreService) GetTheatre(ctx context.Context, id int64) (*models.Theatre, error) {
	return s.theatreRepo.GetByID(ctx, id)
}

func (s *TheatreService) CreateTheatre(ctx context.Context, t *models.Theatre) (*models.Theatre, error) {
	if err := s.theatreRepo.Create(ctx, t); err != nil {
		return nil, err
	}
	return t, nil
}

func (s *TheatreService) UpdateTheatre(ctx context.Context, t *models.Theatre) (*models.Theatre, error) {
	existing, err := s.theatreRepo.GetByID(ctx, int64(t.ID))
	if err != nil {
		return nil, err
	}

	existing.Name = t.Name
	existing.CityID = t.CityID
	existing.Address = t.Address
	existing.IsActive = t.IsActive

	if err := s.theatreRepo.Update(ctx, existing); err != nil {
		return nil, err
	}
	return existing, nil
}

func (s *TheatreService) ListScreens(ctx context.Context, theatreID int64) ([]models.Screen, error) {
	// Validate theatre exists
	if _, err := s.theatreRepo.GetByID(ctx, theatreID); err != nil {
		return nil, err
	}
	return s.theatreRepo.ListScreens(ctx, theatreID)
}

func (s *TheatreService) CreateScreen(ctx context.Context, screen *models.Screen) (*models.Screen, error) {
	// Validate template exists
	tmpl, err := s.seatTemplateRepo.GetByID(ctx, int64(screen.SeatTemplateID))
	if err != nil {
		return nil, err
	}
	screen.TotalSeats = tmpl.TotalSeats

	if err := s.theatreRepo.CreateScreen(ctx, screen); err != nil {
		return nil, err
	}
	return screen, nil
}

func (s *TheatreService) CreateSeatTemplate(ctx context.Context, tmpl *models.SeatTemplate) (*models.SeatTemplate, error) {
	// Parse and validate JSON
	var zones []repository.LayoutZone
	if err := json.Unmarshal([]byte(tmpl.LayoutConfig), &zones); err != nil {
		return nil, pkgerrors.InvalidArg("invalid layout_config JSON: " + err.Error())
	}

	if len(zones) == 0 {
		return nil, pkgerrors.InvalidArg("layout_config must have at least one zone")
	}

	// Calculate total_seats
	totalSeats := uint(0)
	for _, zone := range zones {
		if zone.RowStart == "" || zone.RowEnd == "" || zone.SeatsPerRow <= 0 || zone.SeatTypeID == 0 {
			return nil, pkgerrors.InvalidArg("each zone must have row_start, row_end, seats_per_row, and seat_type_id")
		}
		rowCount := uint(zone.RowEnd[0]-zone.RowStart[0]) + 1
		totalSeats += rowCount * uint(zone.SeatsPerRow)
	}
	tmpl.TotalSeats = totalSeats

	if err := s.seatTemplateRepo.Create(ctx, tmpl); err != nil {
		return nil, err
	}
	return tmpl, nil
}

func (s *TheatreService) ListSeatTemplates(ctx context.Context) ([]models.SeatTemplate, error) {
	return s.seatTemplateRepo.List(ctx)
}
