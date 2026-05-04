package model

import (
	"time"
)

type Review struct {
	BaseModel
	UserID        uint      `gorm:"not null;index" json:"user_id"`
	MerchantID    uint      `gorm:"not null;index" json:"merchant_id"`
	ServiceID     uint      `gorm:"index" json:"service_id"`
	AppointmentID uint      `gorm:"index" json:"appointment_id"`
	ProductID     uint      `gorm:"index" json:"product_id"`
	Rating        int       `gorm:"not null" json:"rating"`
	Comment       string    `gorm:"type:text" json:"comment"`
	Reply         string    `gorm:"type:text" json:"reply"`
	Images        string    `gorm:"type:text" json:"images"`
	CreatedAt     time.Time `json:"created_at"`
}
