package request

type ServiceCreateRequest struct {
	Name        string  `json:"name" binding:"required,min=1,max=100"`
	Description string  `json:"description"`
	Price       float64 `json:"price" binding:"required,gt=0"`
	Duration    int     `json:"duration" binding:"required,gt=0"`
	Image       string  `json:"image"`
	CategoryID  uint    `json:"category_id"`
}

type ServiceUpdateRequest struct {
	Name        string  `json:"name" binding:"required,min=1,max=100"`
	Description string  `json:"description"`
	Price       float64 `json:"price" binding:"required,gt=0"`
	Duration    int     `json:"duration" binding:"required,gt=0"`
	Image       string  `json:"image"`
	CategoryID  uint    `json:"category_id"`
}

type ServiceStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=0 1"`
}

type ServiceBatchStatusRequest struct {
	IDs     []uint `json:"ids" binding:"required,min=1"`
	Status  int    `json:"status" binding:"required,oneof=0 1"`
}

type ServiceBatchDeleteRequest struct {
	IDs []uint `json:"ids" binding:"required,min=1"`
}
