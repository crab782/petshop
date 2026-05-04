package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type OrderRepository struct {
	db *gorm.DB
}

func NewOrderRepository(db *gorm.DB) *OrderRepository {
	return &OrderRepository{db: db}
}

func (r *OrderRepository) Create(order *model.ProductOrder) error {
	return r.db.Create(order).Error
}

func (r *OrderRepository) GetByID(id uint) (*model.ProductOrder, error) {
	var order model.ProductOrder
	err := r.db.First(&order, id).Error
	if err != nil {
		return nil, err
	}
	return &order, nil
}

func (r *OrderRepository) Update(order *model.ProductOrder) error {
	return r.db.Save(order).Error
}

func (r *OrderRepository) Delete(id uint) error {
	return r.db.Delete(&model.ProductOrder{}, id).Error
}

func (r *OrderRepository) ListByUserID(userID uint, p *Pagination) ([]model.ProductOrder, int64, error) {
	var orders []model.ProductOrder
	var total int64

	r.db.Model(&model.ProductOrder{}).Where("user_id = ?", userID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("user_id = ?", userID).Find(&orders).Error
	return orders, total, err
}

func (r *OrderRepository) ListByMerchantID(merchantID uint, p *Pagination) ([]model.ProductOrder, int64, error) {
	var orders []model.ProductOrder
	var total int64

	r.db.Model(&model.ProductOrder{}).Where("merchant_id = ?", merchantID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("merchant_id = ?", merchantID).Find(&orders).Error
	return orders, total, err
}

func (r *OrderRepository) List(p *Pagination) ([]model.ProductOrder, int64, error) {
	var orders []model.ProductOrder
	var total int64

	r.db.Model(&model.ProductOrder{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&orders).Error
	return orders, total, err
}

type ProductOrderItemRepository struct {
	db *gorm.DB
}

func NewProductOrderItemRepository(db *gorm.DB) *ProductOrderItemRepository {
	return &ProductOrderItemRepository{db: db}
}

func (r *ProductOrderItemRepository) Create(item *model.ProductOrderItem) error {
	return r.db.Create(item).Error
}

func (r *ProductOrderItemRepository) GetByID(id uint) (*model.ProductOrderItem, error) {
	var item model.ProductOrderItem
	err := r.db.First(&item, id).Error
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (r *ProductOrderItemRepository) ListByOrderID(orderID uint) ([]model.ProductOrderItem, error) {
	var items []model.ProductOrderItem
	err := r.db.Where("order_id = ?", orderID).Find(&items).Error
	return items, err
}

func (r *ProductOrderItemRepository) DeleteByOrderID(orderID uint) error {
	return r.db.Where("order_id = ?", orderID).Delete(&model.ProductOrderItem{}).Error
}
