package model

import (
	"time"
)

type Activity struct {
	BaseModel
	Title    string    `gorm:"size:200;not null" json:"title"`
	Content  string    `gorm:"type:text" json:"content"`
	Type     int       `json:"type"`
	StartTime time.Time `json:"start_time"`
	EndTime   time.Time `json:"end_time"`
	Status   int       `gorm:"default:1" json:"status"`
}
