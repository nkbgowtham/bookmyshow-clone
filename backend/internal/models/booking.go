package models

import "time"

type Booking struct {
	ID          uint      `gorm:"primaryKey;autoIncrement"`
	UserID      uint      `gorm:"column:user_id;not null;index"`
	ShowtimeID  uint      `gorm:"column:showtime_id;not null;index"`
	TotalAmount float64   `gorm:"column:total_amount;type:decimal(10,2);not null"`
	Status      string    `gorm:"column:status;type:enum('PENDING','CONFIRMED','CANCELLED');default:'PENDING';not null;index"`
	BookingRef  string    `gorm:"column:booking_ref;uniqueIndex;not null"`
	CreatedAt   time.Time `gorm:"column:created_at;autoCreateTime"`
	UpdatedAt   time.Time `gorm:"column:updated_at;autoUpdateTime"`

	User         User          `gorm:"foreignKey:UserID"`
	Showtime     Showtime      `gorm:"foreignKey:ShowtimeID"`
	BookingSeats []BookingSeat `gorm:"foreignKey:BookingID"`
	Payment      *Payment      `gorm:"foreignKey:BookingID"`
}

func (Booking) TableName() string { return "bookings" }
