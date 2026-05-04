package dto

type PaginationRequest struct {
	Page     int    `form:"page,default=1"`
	PageSize int    `form:"page_size,default=10"`
	Status   int    `form:"status"`
	Keyword  string `form:"keyword"`
}

type IDRequest struct {
	ID uint `uri:"id" binding:"required"`
}

type IDsRequest struct {
	IDs []uint `json:"ids" binding:"required,min=1"`
}

type StatusRequest struct {
	Status int `json:"status" binding:"required"`
}

type BatchStatusRequest struct {
	IDs    []uint `json:"ids" binding:"required,min=1"`
	Status int    `json:"status" binding:"required"`
}

type BatchDeleteRequest struct {
	IDs []uint `json:"ids" binding:"required,min=1"`
}

type UpdateUserStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=0 1 2"`
}

type UpdateMerchantStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=0 1 2 3"`
}

type AuditMerchantRequest struct {
	Status  int    `json:"status" binding:"required,oneof=2 3"`
	Reason  string `json:"reason"`
}

type AuditShopRequest struct {
	Status  int    `json:"status" binding:"required,oneof=2 3"`
	Reason  string `json:"reason"`
}

type UpdateProductRequest struct {
	Name        string  `json:"name" binding:"required,max=100"`
	Description string  `json:"description"`
	Price       float64 `json:"price" binding:"required,gt=0"`
	Stock       int     `json:"stock" binding:"gte=0"`
	Image       string  `json:"image"`
	CategoryID  uint    `json:"category_id"`
}

type UpdateServiceStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=0 1 2"`
}

type AuditReviewRequest struct {
	Status int    `json:"status" binding:"required,oneof=2 3"`
	Reason string `json:"reason"`
}

type MarkViolationRequest struct {
	Reason string `json:"reason" binding:"required"`
}

type CreateAnnouncementRequest struct {
	Title   string `json:"title" binding:"required,max=200"`
	Content string `json:"content" binding:"required"`
}

type UpdateAnnouncementRequest struct {
	Title   string `json:"title" binding:"required,max=200"`
	Content string `json:"content" binding:"required"`
}

type BatchPublishRequest struct {
	IDs []uint `json:"ids" binding:"required,min=1"`
}

type UpdateSystemConfigRequest struct {
	Key   string `json:"key" binding:"required"`
	Value string `json:"value" binding:"required"`
}

type UpdateSystemSettingsRequest struct {
	Settings map[string]string `json:"settings" binding:"required"`
}

type CreateActivityRequest struct {
	Title     string `json:"title" binding:"required,max=200"`
	Content   string `json:"content"`
	Type      int    `json:"type" binding:"required,oneof=1 2 3"`
	StartTime string `json:"start_time" binding:"required"`
	EndTime   string `json:"end_time" binding:"required"`
}

type UpdateActivityRequest struct {
	Title     string `json:"title" binding:"required,max=200"`
	Content   string `json:"content"`
	Type      int    `json:"type" binding:"required,oneof=1 2 3"`
	StartTime string `json:"start_time" binding:"required"`
	EndTime   string `json:"end_time" binding:"required"`
}

type UpdateActivityStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=0 1 2"`
}

type CreateTaskRequest struct {
	Title      string `json:"title" binding:"required,max=200"`
	Type       int    `json:"type" binding:"required,oneof=1 2 3 4"`
	ExecuteTime string `json:"execute_time" binding:"required"`
}

type UpdateTaskRequest struct {
	Title      string `json:"title" binding:"required,max=200"`
	Type       int    `json:"type" binding:"required,oneof=1 2 3 4"`
	ExecuteTime string `json:"execute_time" binding:"required"`
}
