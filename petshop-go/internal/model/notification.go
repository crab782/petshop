package model

type Notification struct {
	BaseModel
	UserID   uint   `gorm:"not null;index" json:"user_id"`
	Title    string `gorm:"size:200;not null" json:"title"`
	Content  string `gorm:"type:text" json:"content"`
	Type     int    `json:"type"`
	IsRead   int    `gorm:"default:0" json:"is_read"`
}
