package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type ProductRepository struct {
	db *gorm.DB
}

func NewProductRepository(db *gorm.DB) *ProductRepository {
	return &ProductRepository{db: db}
}

func (r *ProductRepository) Create(product *model.Product) error {
	return r.db.Create(product).Error
}

func (r *ProductRepository) GetByID(id uint) (*model.Product, error) {
	var product model.Product
	err := r.db.First(&product, id).Error
	if err != nil {
		return nil, err
	}
	return &product, nil
}

func (r *ProductRepository) Update(product *model.Product) error {
	return r.db.Save(product).Error
}

func (r *ProductRepository) Delete(id uint) error {
	return r.db.Delete(&model.Product{}, id).Error
}

func (r *ProductRepository) ListByMerchantID(merchantID uint, p *Pagination) ([]model.Product, int64, error) {
	var products []model.Product
	var total int64

	r.db.Model(&model.Product{}).Where("merchant_id = ?", merchantID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("merchant_id = ?", merchantID).Find(&products).Error
	return products, total, err
}

func (r *ProductRepository) ListByCategoryID(categoryID uint, p *Pagination) ([]model.Product, int64, error) {
	var products []model.Product
	var total int64

	r.db.Model(&model.Product{}).Where("category_id = ?", categoryID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("category_id = ?", categoryID).Find(&products).Error
	return products, total, err
}

func (r *ProductRepository) List(p *Pagination) ([]model.Product, int64, error) {
	var products []model.Product
	var total int64

	r.db.Model(&model.Product{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&products).Error
	return products, total, err
}
