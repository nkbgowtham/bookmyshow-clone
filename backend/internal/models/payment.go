package models

import "time"

type Payment struct {
	ID         uint      `gorm:"primaryKey;autoIncrement"`
	BookingID  uint      `gorm:"column:booking_id;uniqueIndex;not null"`
	Amount     float64   `gorm:"column:amount;type:decimal(10,2);not null"`
	Status     string    `gorm:"column:status;type:enum('PENDING','SUCCESS','FAILED');default:'PENDING';not null;index"`
	GatewayRef *string   `gorm:"column:gateway_ref;index"`
	CreatedAt  time.Time `gorm:"column:created_at;autoCreateTime"`
	UpdatedAt  time.Time `gorm:"column:updated_at;autoUpdateTime"`

	Booking Booking `gorm:"foreignKey:BookingID"`
}

func (Payment) TableName() string { return "payments" }
