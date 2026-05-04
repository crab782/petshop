package request

type ProductCreateRequest struct {
	Name        string  `json:"name" binding:"required,min=1,max=100"`
	Description string  `json:"description"`
	Price       float64 `json:"price" binding:"required,gt=0"`
	Stock       int     `json:"stock" binding:"required,gte=0"`
	Image       string  `json:"image"`
	CategoryID  uint    `json:"category_id"`
}

type ProductUpdateRequest struct {
	Name        string  `json:"name" binding:"required,min=1,max=100"`
	Description string  `json:"description"`
	Price       float64 `json:"price" binding:"required,gt=0"`
	Stock       int     `json:"stock" binding:"required,gte=0"`
	Image       string  `json:"image"`
	CategoryID  uint    `json:"category_id"`
}

type ProductStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=0 1"`
}

type ProductBatchStatusRequest struct {
	IDs     []uint `json:"ids" binding:"required,min=1"`
	Status  int    `json:"status" binding:"required,oneof=0 1"`
}

type ProductBatchDeleteRequest struct {
	IDs []uint `json:"ids" binding:"required,min=1"`
}

type ProductPagedRequest struct {
	Page     int    `form:"page" binding:"omitempty,min=1"`
	PageSize int    `form:"page_size" binding:"omitempty,min=1,max=100"`
	Keyword  string `form:"keyword"`
	Status   int    `form:"status"`
}

type OrderListRequest struct {
	Page     int    `form:"page" binding:"omitempty,min=1"`
	PageSize int    `form:"page_size" binding:"omitempty,min=1,max=100"`
	Status   int    `form:"status"`
}

type ProductOrderStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=1 2 3 4 5"`
}

type LogisticsRequest struct {
	LogisticsCompany string `json:"logistics_company" binding:"required"`
	TrackingNumber   string `json:"tracking_number" binding:"required"`
}
