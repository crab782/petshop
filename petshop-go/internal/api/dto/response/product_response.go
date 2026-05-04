package response

type ProductResponse struct {
	ID          uint    `json:"id"`
	MerchantID  uint    `json:"merchant_id"`
	CategoryID  uint    `json:"category_id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Price       float64 `json:"price"`
	Stock       int     `json:"stock"`
	Image       string  `json:"image"`
	Status      int     `json:"status"`
}

type ProductDetailResponse struct {
	ProductResponse
	MerchantName string `json:"merchant_name"`
	CategoryName string `json:"category_name"`
}

type ProductListResponse struct {
	Products []ProductResponse `json:"products"`
	Total    int64             `json:"total"`
	Page     int               `json:"page"`
	PageSize int               `json:"page_size"`
}

type ProductReviewResponse struct {
	Reviews []ReviewResponse `json:"reviews"`
	Total   int64            `json:"total"`
	Page    int              `json:"page"`
	PageSize int             `json:"page_size"`
}

type ReviewResponse struct {
	ID            uint   `json:"id"`
	UserID        uint   `json:"user_id"`
	UserName      string `json:"user_name"`
	MerchantID    uint   `json:"merchant_id"`
	ServiceID     uint   `json:"service_id"`
	AppointmentID uint   `json:"appointment_id"`
	ProductID     uint   `json:"product_id"`
	Rating        int    `json:"rating"`
	Comment       string `json:"comment"`
	Reply         string `json:"reply"`
	Images        string `json:"images"`
	CreatedAt     string `json:"created_at"`
}
