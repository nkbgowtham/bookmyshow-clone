package models

import "time"

type Showtime struct {
	ID         uint      `gorm:"primaryKey;autoIncrement"`
	MovieID    uint      `gorm:"column:movie_id;not null;index"`
	ScreenID   uint      `gorm:"column:screen_id;not null;index"`
	LanguageID uint      `gorm:"column:language_id;not null;index"`
	StartTime  time.Time `gorm:"column:start_time;not null;index"`
	EndTime    time.Time `gorm:"column:end_time;not null"`
	BasePrice  float64   `gorm:"column:base_price;type:decimal(10,2);not null"`
	IsActive   bool      `gorm:"column:is_active;default:1;not null;index"`
	CreatedAt  time.Time `gorm:"column:created_at;autoCreateTime"`

	Movie    Movie    `gorm:"foreignKey:MovieID"`
	Screen   Screen   `gorm:"foreignKey:ScreenID"`
	Language Language `gorm:"foreignKey:LanguageID"`
}

func (Showtime) TableName() string { return "showtimes" }
