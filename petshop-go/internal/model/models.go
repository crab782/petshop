package model

import "time"

// User maps table `user` (Java entity com.petshop.entity.User).
type User struct {
	ID           uint      `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	Username     string    `gorm:"column:username" json:"username"`
	Email        string    `gorm:"column:email" json:"email"`
	Password     string    `gorm:"column:password" json:"-"`
	Phone        string    `gorm:"column:phone" json:"phone"`
	Avatar       string    `gorm:"column:avatar" json:"avatar"`
	WechatOpenID string    `gorm:"column:wechat_open_id" json:"wechatOpenId"`
	Status       string    `gorm:"column:status" json:"status"`
	CreatedAt    time.Time `gorm:"column:created_at" json:"createdAt"`
	UpdatedAt    time.Time `gorm:"column:updated_at" json:"updatedAt"`
}

func (User) TableName() string { return "user" }

// Merchant maps table `merchant`.
type Merchant struct {
	ID            uint      `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	Name          string    `gorm:"column:name" json:"name"`
	ContactPerson string    `gorm:"column:contact_person" json:"contactPerson"`
	Phone         string    `gorm:"column:phone" json:"phone"`
	Email         string    `gorm:"column:email" json:"email"`
	Password      string    `gorm:"column:password" json:"-"`
	Address       string    `gorm:"column:address" json:"address"`
	Logo          string    `gorm:"column:logo" json:"logo"`
	Status        string    `gorm:"column:status" json:"status"`
	CreatedAt     time.Time `gorm:"column:created_at" json:"createdAt"`
	UpdatedAt     time.Time `gorm:"column:updated_at" json:"updatedAt"`
}

func (Merchant) TableName() string { return "merchant" }

// Admin maps table `admin`.
type Admin struct {
	ID        uint      `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	Username  string    `gorm:"column:username" json:"username"`
	Password  string    `gorm:"column:password" json:"-"`
	CreatedAt time.Time `gorm:"column:created_at" json:"createdAt"`
	UpdatedAt time.Time `gorm:"column:updated_at" json:"updatedAt"`
}

func (Admin) TableName() string { return "admin" }

// MerchantUser maps table `merchant_user` (merchant owner/staff accounts).
type MerchantUser struct {
	ID         uint      `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	MerchantID uint      `gorm:"column:merchant_id" json:"merchantId"`
	Username   string    `gorm:"column:username" json:"username"`
	Phone      string    `gorm:"column:phone" json:"phone"`
	Email      string    `gorm:"column:email" json:"email"`
	Password   string    `gorm:"column:password" json:"-"`
	Role       string    `gorm:"column:role" json:"role"`
	Status     string    `gorm:"column:status" json:"status"`
	Avatar     string    `gorm:"column:avatar" json:"avatar"`
	Position   string    `gorm:"column:position" json:"position"`
	RealName   string    `gorm:"column:real_name" json:"realName"`
	CreatedAt  time.Time `gorm:"column:created_at" json:"createdAt"`
	UpdatedAt  time.Time `gorm:"column:updated_at" json:"updatedAt"`
}

func (MerchantUser) TableName() string { return "merchant_user" }

// EscrowAccount maps table `escrow_account` (orderhub).
type EscrowAccount struct {
	ID        uint      `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	OrderID   uint      `gorm:"column:order_id" json:"orderId"`
	MerchantID uint     `gorm:"column:merchant_id" json:"merchantId"`
	Amount    float64   `gorm:"column:amount" json:"amount"`
	Status    string    `gorm:"column:status" json:"status"`
	CreatedAt time.Time `gorm:"column:created_at" json:"createdAt"`
	UpdatedAt time.Time `gorm:"column:updated_at" json:"updatedAt"`
}

func (EscrowAccount) TableName() string { return "escrow_account" }
