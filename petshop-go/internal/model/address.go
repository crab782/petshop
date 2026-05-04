package model

type Address struct {
	BaseModel
	UserID        uint   `gorm:"not null;index" json:"user_id"`
	ReceiverName  string `gorm:"size:50;not null" json:"receiver_name"`
	Phone         string `gorm:"size:20;not null" json:"phone"`
	Province      string `gorm:"size:50" json:"province"`
	City          string `gorm:"size:50" json:"city"`
	District      string `gorm:"size:50" json:"district"`
	DetailAddress string `gorm:"size:255" json:"detail_address"`
	IsDefault     int    `gorm:"default:0" json:"is_default"`
}
