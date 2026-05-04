package model

type SearchHistory struct {
	BaseModel
	UserID  uint   `gorm:"not null;index" json:"user_id"`
	Keyword string `gorm:"size:100;not null" json:"keyword"`
}
