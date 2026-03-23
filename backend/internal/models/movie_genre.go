package models

type MovieGenre struct {
	MovieID uint `gorm:"primaryKey;column:movie_id"`
	GenreID uint `gorm:"primaryKey;column:genre_id"`
}

func (MovieGenre) TableName() string { return "movie_genres" }
