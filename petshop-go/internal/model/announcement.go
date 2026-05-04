package model

import (
	"time"
)

type Announcement struct {
	BaseModel
	Title       string    `gorm:"size:200;not null" json:"title"`
	Content     string    `gorm:"type:text;not null" json:"content"`
	Status      int       `gorm:"default:1" json:"status"`
	PublishTime time.Time `json:"publish_time"`
}
