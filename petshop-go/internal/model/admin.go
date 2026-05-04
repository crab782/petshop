package model

type Admin struct {
	BaseModel
	Username string `gorm:"size:50;not null;uniqueIndex" json:"username"`
	Email    string `gorm:"size:100" json:"email"`
	Password string `gorm:"size:255;not null" json:"-"`
}
