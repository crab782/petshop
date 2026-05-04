package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type CartRepository struct {
	db *gorm.DB
}

func NewCartRepository(db *gorm.DB) *CartRepository {
	return &CartRepository{db: db}
}

func (r *CartRepository) Create(cart *model.Cart) error {
	return r.db.Create(cart).Error
}

func (r *CartRepository) GetByID(id uint) (*model.Cart, error) {
	var cart model.Cart
	err := r.db.First(&cart, id).Error
	if err != nil {
		return nil, err
	}
	return &cart, nil
}

func (r *CartRepository) Update(cart *model.Cart) error {
	return r.db.Save(cart).Error
}

func (r *CartRepository) Delete(id uint) error {
	return r.db.Delete(&model.Cart{}, id).Error
}

func (r *CartRepository) ListByUserID(userID uint, p *Pagination) ([]model.Cart, int64, error) {
	var carts []model.Cart
	var total int64

	r.db.Model(&model.Cart{}).Where("user_id = ?", userID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("user_id = ?", userID).Find(&carts).Error
	return carts, total, err
}

func (r *CartRepository) List(p *Pagination) ([]model.Cart, int64, error) {
	var carts []model.Cart
	var total int64

	r.db.Model(&model.Cart{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&carts).Error
	return carts, total, err
}
