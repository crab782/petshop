package response

import "time"

type AppointmentResponse struct {
	ID              uint      `json:"id"`
	UserID          uint      `json:"user_id"`
	MerchantID      uint      `json:"merchant_id"`
	ServiceID       uint      `json:"service_id"`
	PetID           uint      `json:"pet_id"`
	AppointmentTime time.Time `json:"appointment_time"`
	Status          int       `json:"status"`
	TotalPrice      float64   `json:"total_price"`
	Notes           string    `json:"notes"`
	CreatedAt       time.Time `json:"created_at"`
	MerchantName    string    `json:"merchant_name,omitempty"`
	ServiceName     string    `json:"service_name,omitempty"`
	PetName         string    `json:"pet_name,omitempty"`
}

type AppointmentDetailResponse struct {
	ID              uint      `json:"id"`
	UserID          uint      `json:"user_id"`
	MerchantID      uint      `json:"merchant_id"`
	ServiceID       uint      `json:"service_id"`
	PetID           uint      `json:"pet_id"`
	AppointmentTime time.Time `json:"appointment_time"`
	Status          int       `json:"status"`
	TotalPrice      float64   `json:"total_price"`
	Notes           string    `json:"notes"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
	Merchant        interface{} `json:"merchant,omitempty"`
	Service         interface{} `json:"service,omitempty"`
	Pet             interface{} `json:"pet,omitempty"`
	User            interface{} `json:"user,omitempty"`
}

type AppointmentStatsResponse struct {
	TotalAppointments int     `json:"total_appointments"`
	CompletedAppointments int `json:"completed_appointments"`
	CancelledAppointments int `json:"cancelled_appointments"`
	PendingAppointments int   `json:"pending_appointments"`
	TotalSpent         float64 `json:"total_spent"`
	ThisMonthAppointments int  `json:"this_month_appointments"`
	ThisMonthSpent      float64 `json:"this_month_spent"`
}
