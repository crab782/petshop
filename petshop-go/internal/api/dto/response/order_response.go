package response

import "time"

type OrderResponse struct {
	ID               uint      `json:"id"`
	UserID           uint      `json:"user_id"`
	MerchantID       uint      `json:"merchant_id"`
	TotalPrice       float64   `json:"total_price"`
	Status           int       `json:"status"`
	ShippingAddress  string    `json:"shipping_address"`
	LogisticsCompany string    `json:"logistics_company"`
	TrackingNumber   string    `json:"tracking_number"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
	MerchantName     string    `json:"merchant_name,omitempty"`
	Items            []OrderItemResponse `json:"items,omitempty"`
}

type OrderDetailResponse struct {
	ID               uint      `json:"id"`
	UserID           uint      `json:"user_id"`
	MerchantID       uint      `json:"merchant_id"`
	TotalPrice       float64   `json:"total_price"`
	Status           int       `json:"status"`
	ShippingAddress  string    `json:"shipping_address"`
	LogisticsCompany string    `json:"logistics_company"`
	TrackingNumber   string    `json:"tracking_number"`
	Notes            string    `json:"notes"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
	Merchant         interface{} `json:"merchant,omitempty"`
	Items            []OrderItemDetailResponse `json:"items,omitempty"`
	User             interface{} `json:"user,omitempty"`
	Address          interface{} `json:"address,omitempty"`
}

type OrderItemResponse struct {
	ID            uint    `json:"id"`
	ProductID     uint    `json:"product_id"`
	ProductName   string  `json:"product_name"`
	ProductImage  string  `json:"product_image"`
	Quantity      int     `json:"quantity"`
	Price         float64 `json:"price"`
	Subtotal      float64 `json:"subtotal"`
}

type OrderItemDetailResponse struct {
	ID            uint    `json:"id"`
	ProductID     uint    `json:"product_id"`
	ProductName   string  `json:"product_name"`
	ProductImage  string  `json:"product_image"`
	ProductPrice  float64 `json:"product_price"`
	Quantity      int     `json:"quantity"`
	Price         float64 `json:"price"`
	Subtotal      float64 `json:"subtotal"`
}

type OrderPreviewResponse struct {
	Items         []OrderItemResponse `json:"items"`
	TotalPrice    float64             `json:"total_price"`
	ShippingFee   float64             `json:"shipping_fee"`
	Discount      float64             `json:"discount"`
	FinalPrice    float64             `json:"final_price"`
}

type PaymentStatusResponse struct {
	OrderID      uint   `json:"order_id"`
	Paid         bool   `json:"paid"`
	PaidAt       string `json:"paid_at,omitempty"`
	PaymentMethod string `json:"payment_method,omitempty"`
}

type OrderStatsResponse struct {
	TotalOrders     int     `json:"total_orders"`
	PendingOrders   int     `json:"pending_orders"`
	PaidOrders      int     `json:"paid_orders"`
	ShippedOrders   int     `json:"shipped_orders"`
	CompletedOrders int     `json:"completed_orders"`
	CancelledOrders int     `json:"cancelled_orders"`
	RefundedOrders  int     `json:"refunded_orders"`
	TotalSpent      float64 `json:"total_spent"`
}
