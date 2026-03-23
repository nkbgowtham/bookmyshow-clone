package models

type Seat struct {
	ID         uint   `gorm:"primaryKey;autoIncrement"`
	ScreenID   uint   `gorm:"column:screen_id;not null;index"`
	RowLabel   string `gorm:"column:row_label;not null"`
	SeatNumber uint   `gorm:"column:seat_number;not null"`
	SeatTypeID uint   `gorm:"column:seat_type_id;not null;index"`
	IsActive   bool   `gorm:"column:is_active;default:1;not null"`

	Screen   Screen   `gorm:"foreignKey:ScreenID"`
	SeatType SeatType `gorm:"foreignKey:SeatTypeID"`
}

func (Seat) TableName() string { return "seats" }
