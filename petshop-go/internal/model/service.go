package model

type Service struct {
	BaseModel
	MerchantID  uint    `gorm:"not null;index" json:"merchant_id"`
	Name        string  `gorm:"size:100;not null" json:"name"`
	Description string  `gorm:"type:text" json:"description"`
	Price       float64 `gorm:"type:decimal(10,2);not null" json:"price"`
	Duration    int     `gorm:"default:60" json:"duration"`
	Image       string  `gorm:"size:500" json:"image"`
	CategoryID  uint    `gorm:"index" json:"category_id"`
	Status      int     `gorm:"default:1" json:"status"`
}
