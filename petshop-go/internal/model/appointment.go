package model

import (
	"time"
)

type Appointment struct {
	BaseModel
	UserID          uint      `gorm:"not null;index" json:"user_id"`
	MerchantID      uint      `gorm:"not null;index" json:"merchant_id"`
	ServiceID       uint      `gorm:"not null;index" json:"service_id"`
	PetID           uint      `gorm:"not null;index" json:"pet_id"`
	AppointmentTime time.Time `gorm:"not null" json:"appointment_time"`
	Status          int       `gorm:"default:1" json:"status"`
	TotalPrice      float64   `gorm:"type:decimal(10,2)" json:"total_price"`
	Notes           string    `gorm:"type:text" json:"notes"`
}
