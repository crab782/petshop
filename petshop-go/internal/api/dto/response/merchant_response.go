package response

type MerchantResponse struct {
	ID            uint   `json:"id"`
	Name          string `json:"name"`
	ContactPerson string `json:"contact_person"`
	Phone         string `json:"phone"`
	Email         string `json:"email"`
	Address       string `json:"address"`
	Logo          string `json:"logo"`
	Status        int    `json:"status"`
	Description   string `json:"description"`
}

type MerchantDetailResponse struct {
	MerchantResponse
	ServiceCount  int64 `json:"service_count"`
	ProductCount  int64 `json:"product_count"`
	ReviewCount   int64 `json:"review_count"`
	AverageRating float64 `json:"average_rating"`
}

type MerchantListResponse struct {
	Merchants []MerchantResponse `json:"merchants"`
	Total     int64              `json:"total"`
	Page      int                `json:"page"`
	PageSize  int                `json:"page_size"`
}

type MerchantServicesResponse struct {
	Services []ServiceResponse `json:"services"`
	Total    int64             `json:"total"`
	Page     int               `json:"page"`
	PageSize int               `json:"page_size"`
}

type MerchantProductsResponse struct {
	Products []ProductResponse `json:"products"`
	Total    int64             `json:"total"`
	Page     int               `json:"page"`
	PageSize int               `json:"page_size"`
}

type MerchantReviewsResponse struct {
	Reviews []ReviewResponse `json:"reviews"`
	Total   int64            `json:"total"`
	Page    int              `json:"page"`
	PageSize int             `json:"page_size"`
}

type AvailableSlotsResponse struct {
	Date       string   `json:"date"`
	Slots      []string `json:"slots"`
}
