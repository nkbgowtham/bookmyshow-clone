package models

import "time"

type Theatre struct {
	ID        uint      `gorm:"primaryKey;autoIncrement"`
	Name      string    `gorm:"column:name;not null"`
	CityID    uint      `gorm:"column:city_id;not null;index"`
	Address   string    `gorm:"column:address;type:text;not null"`
	IsActive  bool      `gorm:"column:is_active;default:1;not null;index"`
	CreatedAt time.Time `gorm:"column:created_at;autoCreateTime"`
	UpdatedAt time.Time `gorm:"column:updated_at;autoUpdateTime"`

	City    City     `gorm:"foreignKey:CityID"`
	Screens []Screen `gorm:"foreignKey:TheatreID"`
}

func (Theatre) TableName() string { return "theatres" }
