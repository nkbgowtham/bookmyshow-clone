package repository

import (
	"context"
	"time"

	"github.com/bookmyshow/backend/internal/models"
)

// UserRepository handles user data access.
type UserRepository interface {
	FindByEmail(ctx context.Context, email string) (*models.User, error)
	FindByID(ctx context.Context, id uint) (*models.User, error)
	Create(ctx context.Context, user *models.User) error
	CreateRefreshToken(ctx context.Context, token *models.RefreshToken) error
	FindRefreshTokenByHash(ctx context.Context, hash string) (*models.RefreshToken, error)
	DeleteRefreshToken(ctx context.Context, id uint) error
	DeleteAllRefreshTokensForUser(ctx context.Context, userID uint) error
}

// MovieFilters are filters for listing movies.
type MovieFilters struct {
	CityID     int64
	LanguageID int64
	GenreID    int64
}

// MovieRepository handles movie data access.
type MovieRepository interface {
	List(ctx context.Context, filters MovieFilters, page, pageSize int) ([]models.Movie, int64, error)
	GetByID(ctx context.Context, id int64) (*models.Movie, error)
	Search(ctx context.Context, query string, page, pageSize int) ([]models.Movie, int64, error)
	Create(ctx context.Context, movie *models.Movie, languageIDs, genreIDs []int64) error
	Update(ctx context.Context, movie *models.Movie, languageIDs, genreIDs []int64) error
	SoftDelete(ctx context.Context, id int64) error
	AddImage(ctx context.Context, image *models.MovieImage) error
	DeleteImage(ctx context.Context, movieID, imageID int64) error
}

// TheatreRepository handles theatre data access.
type TheatreRepository interface {
	List(ctx context.Context, cityID int64, page, pageSize int) ([]models.Theatre, int64, error)
	GetByID(ctx context.Context, id int64) (*models.Theatre, error)
	Create(ctx context.Context, t *models.Theatre) error
	Update(ctx context.Context, t *models.Theatre) error
	ListScreens(ctx context.Context, theatreID int64) ([]models.Screen, error)
	CreateScreen(ctx context.Context, screen *models.Screen) error
}

// SeatTemplateRepository handles seat template data access.
type SeatTemplateRepository interface {
	List(ctx context.Context) ([]models.SeatTemplate, error)
	Create(ctx context.Context, t *models.SeatTemplate) error
	GetByID(ctx context.Context, id int64) (*models.SeatTemplate, error)
}

// ShowtimeFilters are filters for listing showtimes.
type ShowtimeFilters struct {
	MovieID    int64
	CityID     int64
	LanguageID int64
	Date       string
	TheatreID  int64
}

// ShowtimeRepository handles showtime data access.
type ShowtimeRepository interface {
	List(ctx context.Context, filters ShowtimeFilters, page, pageSize int) ([]models.Showtime, int64, error)
	GetByID(ctx context.Context, id int64) (*models.Showtime, error)
	Create(ctx context.Context, s *models.Showtime) error
	Update(ctx context.Context, s *models.Showtime) error
	CheckOverlap(ctx context.Context, screenID int64, start, end time.Time, excludeID int64) (bool, error)
}

// SeatRepository handles seat and seat lock data access.
type SeatRepository interface {
	GetByScreenID(ctx context.Context, screenID int64) ([]models.Seat, error)
	GetByIDs(ctx context.Context, ids []int64) ([]models.Seat, error)
	LockSeats(ctx context.Context, locks []models.SeatLock) error
	UnlockSeats(ctx context.Context, showtimeID, userID int64, seatIDs []int64) error
	GetLockedSeats(ctx context.Context, showtimeID int64) ([]models.SeatLock, error)
	GetUserLocks(ctx context.Context, showtimeID, userID int64) ([]models.SeatLock, error)
	CleanupExpiredLocks(ctx context.Context) (int64, error)
	GetBookedSeats(ctx context.Context, showtimeID int64) ([]int64, error)
}

// BookingRepository handles booking data access.
type BookingRepository interface {
	Create(ctx context.Context, booking *models.Booking, seats []models.BookingSeat, showtimeID, userID int64, seatIDs []int64) error
	GetByID(ctx context.Context, id int64) (*models.Booking, error)
	ListByUser(ctx context.Context, userID int64, page, pageSize int) ([]models.Booking, int64, error)
	Cancel(ctx context.Context, id, userID int64) error
	CountConfirmedByShowtime(ctx context.Context, showtimeID int64) (int64, error)
}

// PaymentRepository handles payment data access.
type PaymentRepository interface {
	Create(ctx context.Context, p *models.Payment) error
	GetByBookingID(ctx context.Context, bookingID int64) (*models.Payment, error)
	UpdateStatus(ctx context.Context, id int64, status, gatewayRef string) error
	ProcessCallback(ctx context.Context, gatewayRef, status string) error
}
