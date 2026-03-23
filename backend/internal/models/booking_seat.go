package models

type BookingSeat struct {
	ID        uint    `gorm:"primaryKey;autoIncrement"`
	BookingID uint    `gorm:"column:booking_id;not null;index"`
	SeatID    uint    `gorm:"column:seat_id;not null;index"`
	Price     float64 `gorm:"column:price;type:decimal(10,2);not null"`

	Booking Booking `gorm:"foreignKey:BookingID"`
	Seat    Seat    `gorm:"foreignKey:SeatID"`
}

func (BookingSeat) TableName() string { return "booking_seats" }
