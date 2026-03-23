package models

type Language struct {
	ID   uint   `gorm:"primaryKey;autoIncrement"`
	Name string `gorm:"column:name;not null"`
	Code string `gorm:"column:code;uniqueIndex;not null"`
}

func (Language) TableName() string { return "languages" }
