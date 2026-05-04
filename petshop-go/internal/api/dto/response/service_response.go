package response

type ServiceResponse struct {
	ID          uint    `json:"id"`
	MerchantID  uint    `json:"merchant_id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Price       float64 `json:"price"`
	Duration    int     `json:"duration"`
	Image       string  `json:"image"`
	CategoryID  uint    `json:"category_id"`
	Status      int     `json:"status"`
}

type ServiceDetailResponse struct {
	ServiceResponse
	MerchantName string `json:"merchant_name"`
	CategoryName string `json:"category_name"`
}

type ServiceListResponse struct {
	Services []ServiceResponse `json:"services"`
	Total    int64             `json:"total"`
	Page     int               `json:"page"`
	PageSize int               `json:"page_size"`
}

type RecommendedServiceResponse struct {
	Services []ServiceResponse `json:"services"`
}
