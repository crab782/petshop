package request

type CreateAddressRequest struct {
	ReceiverName  string `json:"receiver_name" binding:"required,min=1,max=50"`
	Phone         string `json:"phone" binding:"required,max=20"`
	Province      string `json:"province" binding:"omitempty,max=50"`
	City          string `json:"city" binding:"omitempty,max=50"`
	District      string `json:"district" binding:"omitempty,max=50"`
	DetailAddress string `json:"detail_address" binding:"omitempty,max=255"`
	IsDefault     int    `json:"is_default" binding:"omitempty,min=0,max=1"`
}

type UpdateAddressRequest struct {
	ReceiverName  string `json:"receiver_name" binding:"omitempty,min=1,max=50"`
	Phone         string `json:"phone" binding:"omitempty,max=20"`
	Province      string `json:"province" binding:"omitempty,max=50"`
	City          string `json:"city" binding:"omitempty,max=50"`
	District      string `json:"district" binding:"omitempty,max=50"`
	DetailAddress string `json:"detail_address" binding:"omitempty,max=255"`
	IsDefault     int    `json:"is_default" binding:"omitempty,min=0,max=1"`
}

type SetDefaultAddressRequest struct {
	IsDefault int `json:"is_default" binding:"omitempty,min=0,max=1"`
}
