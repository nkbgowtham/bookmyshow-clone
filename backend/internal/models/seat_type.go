package models

type SeatType struct {
	ID              uint    `gorm:"primaryKey;autoIncrement"`
	Name            string  `gorm:"column:name;type:enum('REGULAR','PREMIUM','RECLINER');uniqueIndex;not null"`
	PriceMultiplier float64 `gorm:"column:price_multiplier;type:decimal(4,2);default:1.00;not null"`
}

func (SeatType) TableName() string { return "seat_types" }
