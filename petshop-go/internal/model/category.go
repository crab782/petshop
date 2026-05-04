package model

type Category struct {
	BaseModel
	MerchantID uint   `gorm:"index" json:"merchant_id"`
	Name       string `gorm:"size:50;not null" json:"name"`
	ParentID   uint   `gorm:"default:0;index" json:"parent_id"`
	SortOrder  int    `gorm:"default:0" json:"sort_order"`
	Status     int    `gorm:"default:1" json:"status"`
}
