package model

type Merchant struct {
	BaseModel
	Name          string `gorm:"size:100;not null" json:"name"`
	ContactPerson string `gorm:"size:50" json:"contact_person"`
	Phone         string `gorm:"size:20" json:"phone"`
	Email         string `gorm:"size:100" json:"email"`
	Password      string `gorm:"size:255;not null" json:"-"`
	Address       string `gorm:"size:500" json:"address"`
	Logo          string `gorm:"size:500" json:"logo"`
	Status        int    `gorm:"default:1" json:"status"`
	Description   string `gorm:"type:text" json:"description"`
}
