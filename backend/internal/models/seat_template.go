package models

import "time"

type SeatTemplate struct {
	ID           uint      `gorm:"primaryKey;autoIncrement"`
	Name         string    `gorm:"column:name;uniqueIndex;not null"`
	LayoutConfig string    `gorm:"column:layout_config;type:text;not null"`
	TotalSeats   uint      `gorm:"column:total_seats;not null"`
	CreatedAt    time.Time `gorm:"column:created_at;autoCreateTime"`
	UpdatedAt    time.Time `gorm:"column:updated_at;autoUpdateTime"`
}

func (SeatTemplate) TableName() string { return "seat_templates" }
