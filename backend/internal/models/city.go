package models

import "time"

type City struct {
	ID        uint      `gorm:"primaryKey;autoIncrement"`
	Name      string    `gorm:"column:name;not null"`
	State     string    `gorm:"column:state;not null"`
	CreatedAt time.Time `gorm:"column:created_at;autoCreateTime"`

	Theatres []Theatre `gorm:"foreignKey:CityID"`
}

func (City) TableName() string { return "cities" }
