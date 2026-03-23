package models

import "gorm.io/gorm"

type User struct {
	gorm.Model
	Name         string  `gorm:"column:name;not null"`
	Email        string  `gorm:"column:email;uniqueIndex;not null"`
	PasswordHash string  `gorm:"column:password_hash;not null"`
	Phone        *string `gorm:"column:phone"`
	Role         string  `gorm:"column:role;type:enum('USER','ADMIN');default:'USER';not null"`
	IsActive     bool    `gorm:"column:is_active;default:1;not null"`

	RefreshTokens []RefreshToken `gorm:"foreignKey:UserID"`
}

func (User) TableName() string { return "users" }
