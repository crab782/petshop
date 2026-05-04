package model

import (
	"time"
)

type Task struct {
	BaseModel
	Title      string    `gorm:"size:200;not null" json:"title"`
	Type       int       `json:"type"`
	Status     int       `gorm:"default:1" json:"status"`
	ExecuteTime time.Time `json:"execute_time"`
	Result     string    `gorm:"type:text" json:"result"`
}
