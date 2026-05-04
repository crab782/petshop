package dto

type DashboardStats struct {
	TotalUsers       int64 `json:"total_users"`
	TotalMerchants   int64 `json:"total_merchants"`
	TotalProducts     int64 `json:"total_products"`
	TotalServices    int64 `json:"total_services"`
	TotalOrders      int64 `json:"total_orders"`
	TotalAppointments int64 `json:"total_appointments"`
	PendingMerchants  int64 `json:"pending_merchants"`
	PendingShops      int64 `json:"pending_shops"`
	PendingReviews    int64 `json:"pending_reviews"`
	ActiveAnnouncements int64 `json:"active_announcements"`
}

type DashboardStatsResponse struct {
	Stats *DashboardStats `json:"stats"`
}

type PendingMerchantsResponse struct {
	Merchants interface{} `json:"merchants"`
	Total      int64       `json:"total"`
}

type PaginatedResponse struct {
	List       interface{} `json:"list"`
	Total      int64       `json:"total"`
	Page       int         `json:"page"`
	PageSize   int         `json:"page_size"`
	TotalPages int         `json:"total_pages"`
}

type MerchantDetailResponse struct {
	ID           uint   `json:"id"`
	Name         string `json:"name"`
	ContactPerson string `json:"contact_person"`
	Phone        string `json:"phone"`
	Email        string `json:"email"`
	Address      string `json:"address"`
	Logo         string `json:"logo"`
	Status       int    `json:"status"`
	Description  string `json:"description"`
	CreatedAt    string `json:"created_at"`
	UpdatedAt    string `json:"updated_at"`
}

type ProductDetailResponse struct {
	ID          uint    `json:"id"`
	MerchantID  uint    `json:"merchant_id"`
	CategoryID  uint    `json:"category_id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Price       float64 `json:"price"`
	Stock       int     `json:"stock"`
	Image       string  `json:"image"`
	Status      int     `json:"status"`
	CreatedAt   string  `json:"created_at"`
	UpdatedAt   string  `json:"updated_at"`
}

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
	CreatedAt   string  `json:"created_at"`
	UpdatedAt   string  `json:"updated_at"`
}

type ReviewResponse struct {
	ID            uint   `json:"id"`
	UserID        uint   `json:"user_id"`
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

type AuditResponse struct {
	Status int    `json:"status"`
	Reason string `json:"reason"`
}

type BatchOperationResponse struct {
	SuccessCount int      `json:"success_count"`
	FailedIDs    []uint   `json:"failed_ids"`
	FailedReason string   `json:"failed_reason,omitempty"`
}

type OperationResponse struct {
	Message string `json:"message"`
}

type ErrorResponse struct {
	Code    int    `json:"code"`
	Message string `json:"message"`
}

type SystemConfigResponse struct {
	Config map[string]string `json:"config"`
}

type SystemSettingsResponse struct {
	Email   map[string]string `json:"email"`
	SMS     map[string]string `json:"sms"`
	Payment map[string]string `json:"payment"`
	Upload  map[string]string `json:"upload"`
}

type EmailSettingsResponse struct {
	Host     string `json:"host"`
	Port     int    `json:"port"`
	Username string `json:"username"`
	From     string `json:"from"`
}

type SMSSettingsResponse struct {
	Provider string `json:"provider"`
	SignName string `json:"sign_name"`
}

type PaymentSettingsResponse struct {
	Provider   string `json:"provider"`
	MerchantID string `json:"merchant_id"`
}

type UploadSettingsResponse struct {
	MaxSize   int    `json:"max_size"`
	AllowTypes []string `json:"allow_types"`
}
