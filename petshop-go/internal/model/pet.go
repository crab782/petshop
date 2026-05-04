package model

type Pet struct {
	BaseModel
	UserID      uint   `gorm:"not null;index" json:"user_id"`
	Name        string `gorm:"size:50;not null" json:"name"`
	Type        string `gorm:"size:50" json:"type"`
	Breed       string `gorm:"size:50" json:"breed"`
	Age         int    `json:"age"`
	Gender      int    `json:"gender"`
	Avatar      string `gorm:"size:500" json:"avatar"`
	Description string `gorm:"type:text" json:"description"`
}
