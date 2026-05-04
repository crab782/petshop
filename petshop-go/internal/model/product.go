package model

type Product struct {
	BaseModel
	MerchantID  uint    `gorm:"not null;index" json:"merchant_id"`
	CategoryID  uint    `gorm:"index" json:"category_id"`
	Name        string  `gorm:"size:100;not null" json:"name"`
	Description string  `gorm:"type:text" json:"description"`
	Price       float64 `gorm:"type:decimal(10,2);not null" json:"price"`
	Stock       int     `gorm:"default:0" json:"stock"`
	Image       string  `gorm:"size:500" json:"image"`
	Status      int     `gorm:"default:1" json:"status"`
}
