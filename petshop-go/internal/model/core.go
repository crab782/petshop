package model

import "time"

type Pet struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	UserID      uint      `json:"userId"`
	Name        string    `json:"name"`
	Type        string    `json:"type"`
	Breed       string    `json:"breed"`
	Gender      string    `gorm:"column:gender;default:null" json:"gender"`
	Age         int       `json:"age"`
	Weight      float64   `json:"weight"`
	Description string    `gorm:"column:description" json:"description"`
	Remark      string    `gorm:"-" json:"remark"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

func (Pet) TableName() string { return "pet" }

type Product struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	MerchantID  uint      `json:"merchantId"`
	Name        string    `json:"name"`
	Category    string    `json:"category"`
	Price       float64   `json:"price"`
	Stock       int       `json:"stock"`
	Status      string    `gorm:"column:status;default:enabled" json:"status"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

func (Product) TableName() string { return "product" }

type Order struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	OrderNo         string    `json:"orderNo"`
	UserID          uint      `json:"userId"`
	MerchantID      uint      `json:"merchantId"`
	ProductID       uint      `gorm:"-" json:"productId"`
	Quantity        int       `gorm:"-" json:"quantity"`
	TotalPrice      float64   `json:"totalPrice"`
	Status          string    `gorm:"column:status;default:pending" json:"status"`
	Remark          string    `json:"remark"`
	ShippingAddress string    `gorm:"column:shipping_address" json:"shippingAddress"`
	CreatedAt       time.Time `json:"createdAt"`
	UpdatedAt       time.Time `json:"updatedAt"`
}

func (Order) TableName() string { return "product_order" }

type Appointment struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	UserID          uint      `json:"userId"`
	MerchantID      uint      `json:"merchantId"`
	PetID           uint      `json:"petId"`
	ServiceID       uint      `gorm:"column:service_id" json:"serviceId"`
	ServiceType     string    `json:"serviceType"`
	AppointmentTime string    `gorm:"column:appointment_time" json:"appointmentTime"`
	Status          string    `gorm:"column:status;default:pending" json:"status"`
	Notes           string    `gorm:"column:notes" json:"notes"`
	Remark          string    `gorm:"-" json:"remark"`
	CreatedAt       time.Time `json:"createdAt"`
	UpdatedAt       time.Time `json:"updatedAt"`
}

<<<<<<< HEAD
func (Appointment) TableName() string { return "appointments" }

type Address struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	UserID        uint      `json:"userId" gorm:"column:user_id"`
	ContactName   string    `json:"contactName" gorm:"column:contact_name"`
	Phone         string    `json:"phone"`
	Province      string    `json:"province"`
	City          string    `json:"city"`
	District      string    `json:"district"`
	DetailAddress string    `json:"detailAddress" gorm:"column:detail_address"`
	IsDefault     bool      `json:"isDefault" gorm:"column:is_default"`
	CreatedAt     time.Time `json:"createdAt" gorm:"column:created_at"`
	UpdatedAt     time.Time `json:"updatedAt" gorm:"column:updated_at"`
}

func (Address) TableName() string { return "address" }
=======
func (Appointment) TableName() string { return "appointment" }
>>>>>>> origin2
