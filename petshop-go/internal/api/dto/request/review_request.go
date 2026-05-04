package request

type CreateReviewRequest struct {
	MerchantID    uint   `json:"merchant_id" binding:"required"`
	ServiceID     uint   `json:"service_id" binding:"omitempty"`
	AppointmentID uint   `json:"appointment_id" binding:"omitempty"`
	ProductID     uint   `json:"product_id" binding:"omitempty"`
	Rating        int    `json:"rating" binding:"required,min=1,max=5"`
	Comment       string `json:"comment" binding:"omitempty,max=1000"`
	Images        string `json:"images" binding:"omitempty"`
}

type UpdateReviewRequest struct {
	Rating  int    `json:"rating" binding:"omitempty,min=1,max=5"`
	Comment string `json:"comment" binding:"omitempty,max=1000"`
	Images  string `json:"images" binding:"omitempty"`
}

type ReviewListRequest struct {
	MerchantID uint `form:"merchant_id" binding:"omitempty"`
	ServiceID  uint `form:"service_id" binding:"omitempty"`
	ProductID  uint `form:"product_id" binding:"omitempty"`
	Page       int  `form:"page" binding:"omitempty,min=1"`
	PageSize   int  `form:"page_size" binding:"omitempty,min=1,max=100"`
}
