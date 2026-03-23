package models

import "time"

type MovieImage struct {
	ID           uint      `gorm:"primaryKey;autoIncrement"`
	MovieID      uint      `gorm:"column:movie_id;not null;index"`
	URL          string    `gorm:"column:url;not null"`
	ImageType    string    `gorm:"column:image_type;type:enum('POSTER','BANNER','THUMBNAIL','STILL');default:'POSTER';not null"`
	DisplayOrder uint      `gorm:"column:display_order;default:0;not null"`
	CreatedAt    time.Time `gorm:"column:created_at;autoCreateTime"`

	Movie Movie `gorm:"foreignKey:MovieID"`
}

func (MovieImage) TableName() string { return "movie_images" }
