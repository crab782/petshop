package request

type CreateAppointmentRequest struct {
	MerchantID      uint    `json:"merchant_id" binding:"required"`
	ServiceID       uint    `json:"service_id" binding:"required"`
	PetID           uint    `json:"pet_id" binding:"required"`
	AppointmentTime string  `json:"appointment_time" binding:"required"`
	Notes           string  `json:"notes" binding:"omitempty,max=500"`
	TotalPrice      float64 `json:"total_price" binding:"omitempty,min=0"`
}

type UpdateAppointmentRequest struct {
	AppointmentTime string `json:"appointment_time" binding:"omitempty"`
	Notes           string `json:"notes" binding:"omitempty,max=500"`
	Status          int    `json:"status" binding:"omitempty,min=1,max=10"`
}

type CancelAppointmentRequest struct {
	Reason string `json:"reason" binding:"omitempty,max=500"`
}

type AppointmentListRequest struct {
	Status     int `form:"status" binding:"omitempty,min=1,max=10"`
	Page       int `form:"page" binding:"omitempty,min=1"`
	PageSize   int `form:"page_size" binding:"omitempty,min=1,max=100"`
	MerchantID uint `form:"merchant_id" binding:"omitempty"`
}

type AppointmentStatsRequest struct {
	StartDate string `form:"start_date" binding:"omitempty"`
	EndDate   string `form:"end_date" binding:"omitempty"`
}
