package model

import (
	"time"
)

type User struct {
	BaseModel
	Username string    `gorm:"size:50;not null;uniqueIndex" json:"username"`
	Phone    string    `gorm:"size:20;uniqueIndex" json:"phone"`
	Email    string    `gorm:"size:100;uniqueIndex" json:"email"`
	Password string    `gorm:"size:255;not null" json:"-"`
	Avatar   string    `gorm:"size:500" json:"avatar"`
	Status   int       `gorm:"default:1" json:"status"`
	Gender   int       `gorm:"default:0" json:"gender"`
	Birthday time.Time `json:"birthday"`
}
