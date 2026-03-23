package models

import "time"

type Screen struct {
	ID             uint      `gorm:"primaryKey;autoIncrement"`
	TheatreID      uint      `gorm:"column:theatre_id;not null;index"`
	Name           string    `gorm:"column:name;not null"`
	SeatTemplateID uint      `gorm:"column:seat_template_id;not null;index"`
	TotalSeats     uint      `gorm:"column:total_seats;not null"`
	CreatedAt      time.Time `gorm:"column:created_at;autoCreateTime"`

	Theatre      Theatre      `gorm:"foreignKey:TheatreID"`
	SeatTemplate SeatTemplate `gorm:"foreignKey:SeatTemplateID"`
	Seats        []Seat       `gorm:"foreignKey:ScreenID"`
}

func (Screen) TableName() string { return "screens" }
