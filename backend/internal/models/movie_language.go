package models

type MovieLanguage struct {
	MovieID    uint `gorm:"primaryKey;column:movie_id"`
	LanguageID uint `gorm:"primaryKey;column:language_id"`
}

func (MovieLanguage) TableName() string { return "movie_languages" }
