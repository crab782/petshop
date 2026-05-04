package model

type Favorite struct {
	BaseModel
	UserID     uint `gorm:"index" json:"user_id"`
	MerchantID uint `gorm:"index" json:"merchant_id"`
	ServiceID  uint `gorm:"index" json:"service_id"`
	ProductID  uint `gorm:"index" json:"product_id"`
	Type       int  `gorm:"not null" json:"type"`
}
