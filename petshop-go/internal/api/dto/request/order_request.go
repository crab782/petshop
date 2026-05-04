package request

type CreateOrderRequest struct {
	MerchantID      uint                `json:"merchant_id" binding:"required"`
	Items           []OrderItemRequest  `json:"items" binding:"required,min=1,dive"`
	ShippingAddress string              `json:"shipping_address" binding:"omitempty,max=500"`
	AddressID       uint                `json:"address_id" binding:"omitempty"`
	Notes           string              `json:"notes" binding:"omitempty,max=500"`
}

type OrderItemRequest struct {
	ProductID uint `json:"product_id" binding:"required"`
	Quantity  int  `json:"quantity" binding:"required,min=1"`
}

type PreviewOrderRequest struct {
	MerchantID      uint               `json:"merchant_id" binding:"required"`
	Items           []OrderItemRequest `json:"items" binding:"required,min=1,dive"`
	ShippingAddress string             `json:"shipping_address" binding:"omitempty,max=500"`
	AddressID       uint               `json:"address_id" binding:"omitempty"`
}

type PayOrderRequest struct {
	PaymentMethod string `json:"payment_method" binding:"omitempty,max=50"`
}

type CancelOrderRequest struct {
	Reason string `json:"reason" binding:"omitempty,max=500"`
}

type RefundOrderRequest struct {
	Reason string `json:"reason" binding:"required,max=500"`
}

type BatchCancelOrderRequest struct {
	OrderIDs []uint `json:"order_ids" binding:"required,min=1,dive"`
}

type BatchDeleteOrderRequest struct {
	OrderIDs []uint `json:"order_ids" binding:"required,min=1,dive"`
}

type OrderListRequest struct {
	Status     int    `form:"status" binding:"omitempty,min=1,max=10"`
	Page       int    `form:"page" binding:"omitempty,min=1"`
	PageSize   int    `form:"page_size" binding:"omitempty,min=1,max=100"`
	MerchantID uint   `form:"merchant_id" binding:"omitempty"`
	StartDate  string `form:"start_date" binding:"omitempty"`
	EndDate    string `form:"end_date" binding:"omitempty"`
}
