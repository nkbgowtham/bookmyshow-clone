package models

import "time"

// SeatLock has no deleted_at (hard deletes only)
type SeatLock struct {
	ID         uint      `gorm:"primaryKey;autoIncrement"`
	SeatID     uint      `gorm:"column:seat_id;not null"`
	ShowtimeID uint      `gorm:"column:showtime_id;not null;index"`
	UserID     uint      `gorm:"column:user_id;not null;index"`
	LockedAt   time.Time `gorm:"column:locked_at;autoCreateTime"`
	ExpiresAt  time.Time `gorm:"column:expires_at;not null;index"`

	Seat     Seat     `gorm:"foreignKey:SeatID"`
	Showtime Showtime `gorm:"foreignKey:ShowtimeID"`
	User     User     `gorm:"foreignKey:UserID"`
}

func (SeatLock) TableName() string { return "seat_locks" }
