package models

import (
	"time"

	"gorm.io/gorm"
)

type Movie struct {
	gorm.Model
	Title           string    `gorm:"column:title;not null;index"`
	Description     *string   `gorm:"column:description;type:text"`
	DurationMinutes uint      `gorm:"column:duration_minutes;not null"`
	ReleaseDate     time.Time `gorm:"column:release_date;not null"`
	Rating          *float64  `gorm:"column:rating;type:decimal(3,1)"`
	IsActive        bool      `gorm:"column:is_active;default:1;not null;index"`

	Languages []Language   `gorm:"many2many:movie_languages;joinForeignKey:MovieID;joinReferences:LanguageID"`
	Images    []MovieImage `gorm:"foreignKey:MovieID"`
	Genres    []Genre      `gorm:"many2many:movie_genres;joinForeignKey:MovieID;joinReferences:GenreID"`
}

func (Movie) TableName() string { return "movies" }
