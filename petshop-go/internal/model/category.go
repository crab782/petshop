package model

import "time"

type Category struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	ParentID     *uint     `gorm:"column:parent_id" json:"parentId"`
	Level        *int      `gorm:"column:level" json:"level"`
	MerchantID   *uint     `gorm:"column:merchant_id" json:"merchantId"`
	Name         string    `gorm:"column:name" json:"name"`
	Code         string    `gorm:"column:code" json:"code"`
	Icon         string    `gorm:"column:icon" json:"icon"`
	Description  string    `gorm:"column:description" json:"description"`
	Sort         int       `gorm:"column:sort" json:"sort"`
	SortOrder    int       `gorm:"column:sort_order" json:"sortOrder"`
	Status       string    `gorm:"column:status" json:"status"`
	Enabled      bool      `gorm:"column:enabled" json:"enabled"`
	ProductCount int       `gorm:"column:product_count" json:"productCount"`
	SpecialRules string    `gorm:"column:special_rules" json:"specialRules"`
	Metadata     string    `gorm:"column:metadata" json:"metadata"`
	CreatedAt    time.Time `gorm:"column:created_at" json:"createdAt"`
	UpdatedAt    time.Time `gorm:"column:updated_at" json:"updatedAt"`
}

func (Category) TableName() string { return "category" }