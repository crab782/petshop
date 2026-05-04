package model

type ProductOrder struct {
	BaseModel
	UserID            uint    `gorm:"not null;index" json:"user_id"`
	MerchantID        uint    `gorm:"not null;index" json:"merchant_id"`
	TotalPrice        float64 `gorm:"type:decimal(10,2);not null" json:"total_price"`
	Status            int     `gorm:"default:1" json:"status"`
	ShippingAddress   string  `gorm:"size:500" json:"shipping_address"`
	LogisticsCompany  string  `gorm:"size:100" json:"logistics_company"`
	TrackingNumber    string  `gorm:"size:100" json:"tracking_number"`
}
