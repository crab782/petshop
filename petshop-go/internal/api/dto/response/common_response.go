package response

import "time"

type PetResponse struct {
	ID          uint      `json:"id"`
	UserID      uint      `json:"user_id"`
	Name        string    `json:"name"`
	Type        string    `json:"type"`
	Breed       string    `json:"breed"`
	Age         int       `json:"age"`
	Gender      int       `json:"gender"`
	Avatar      string    `json:"avatar"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
}

type PetDetailResponse struct {
	ID          uint      `json:"id"`
	UserID      uint      `json:"user_id"`
	Name        string    `json:"name"`
	Type        string    `json:"type"`
	Breed       string    `json:"breed"`
	Age         int       `json:"age"`
	Gender      int       `json:"gender"`
	Avatar      string    `json:"avatar"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	AppointmentCount int  `json:"appointment_count"`
	OrderCount      int  `json:"order_count"`
}

type AddressResponse struct {
	ID             uint   `json:"id"`
	UserID         uint   `json:"user_id"`
	ReceiverName   string `json:"receiver_name"`
	Phone          string `json:"phone"`
	Province       string `json:"province"`
	City           string `json:"city"`
	District       string `json:"district"`
	DetailAddress  string `json:"detail_address"`
	IsDefault      int    `json:"is_default"`
	FullAddress    string `json:"full_address,omitempty"`
}

type ReviewResponse struct {
	ID           uint      `json:"id"`
	UserID       uint      `json:"user_id"`
	MerchantID   uint      `json:"merchant_id"`
	ServiceID    uint      `json:"service_id"`
	ProductID    uint      `json:"product_id"`
	Rating       int       `json:"rating"`
	Comment      string    `json:"comment"`
	Images       string    `json:"images"`
	Reply        string    `json:"reply"`
	CreatedAt    time.Time `json:"created_at"`
	MerchantName string    `json:"merchant_name,omitempty"`
	UserName     string    `json:"user_name,omitempty"`
}

type FavoriteMerchantResponse struct {
	ID        uint      `json:"id"`
	MerchantID uint     `json:"merchant_id"`
	CreatedAt time.Time `json:"created_at"`
	Merchant  interface{} `json:"merchant,omitempty"`
}

type FavoriteServiceResponse struct {
	ID        uint      `json:"id"`
	ServiceID uint      `json:"service_id"`
	CreatedAt time.Time `json:"created_at"`
	Service   interface{} `json:"service,omitempty"`
}

type FavoriteProductResponse struct {
	ID        uint      `json:"id"`
	ProductID uint      `json:"product_id"`
	CreatedAt time.Time `json:"created_at"`
	Product   interface{} `json:"product,omitempty"`
}

type CartResponse struct {
	ID        uint      `json:"id"`
	UserID    uint      `json:"user_id"`
	ProductID uint      `json:"product_id"`
	Quantity  int       `json:"quantity"`
	Product   interface{} `json:"product,omitempty"`
	Checked   bool      `json:"checked,omitempty"`
}

type CartListResponse struct {
	Items      []CartItemFullResponse `json:"items"`
	TotalPrice float64               `json:"total_price"`
	TotalCount int                   `json:"total_count"`
}

type CartItemFullResponse struct {
	ID          uint    `json:"id"`
	ProductID   uint    `json:"product_id"`
	ProductName string  `json:"product_name"`
	ProductImage string `json:"product_image"`
	Price       float64 `json:"price"`
	Stock       int     `json:"stock"`
	Quantity    int     `json:"quantity"`
	Subtotal    float64 `json:"subtotal"`
}

type NotificationResponse struct {
	ID        uint      `json:"id"`
	UserID    uint      `json:"user_id"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	Type      int       `json:"type"`
	IsRead    int       `json:"is_read"`
	CreatedAt time.Time `json:"created_at"`
}

type UnreadCountResponse struct {
	Count int `json:"count"`
}

type SearchHistoryResponse struct {
	ID        uint      `json:"id"`
	UserID    uint      `json:"user_id"`
	Keyword   string    `json:"keyword"`
	CreatedAt time.Time `json:"created_at"`
}

type HomeStatsResponse struct {
	PetCount         int     `json:"pet_count"`
	OrderCount       int     `json:"order_count"`
	AppointmentCount int     `json:"appointment_count"`
	TotalSpent       float64 `json:"total_spent"`
	PendingPayments  int     `json:"pending_payments"`
	PendingAppointments int   `json:"pending_appointments"`
}

type ActivityResponse struct {
	ID        uint      `json:"id"`
	Type      string    `json:"type"`
	Title     string    `json:"title"`
	Content  string    `json:"content"`
	CreatedAt time.Time `json:"created_at"`
}

type ServiceResponse struct {
	ID           uint      `json:"id"`
	MerchantID   uint      `json:"merchant_id"`
	Name         string    `json:"name"`
	Description  string    `json:"description"`
	Price        float64   `json:"price"`
	Duration     int       `json:"duration"`
	Image        string    `json:"image"`
	CategoryID   uint      `json:"category_id"`
	Status       int       `json:"status"`
	MerchantName string    `json:"merchant_name,omitempty"`
}
