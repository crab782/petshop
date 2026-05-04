package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type CategoryRepository struct {
	db *gorm.DB
}

func NewCategoryRepository(db *gorm.DB) *CategoryRepository {
	return &CategoryRepository{db: db}
}

func (r *CategoryRepository) Create(category *model.Category) error {
	return r.db.Create(category).Error
}

func (r *CategoryRepository) GetByID(id uint) (*model.Category, error) {
	var category model.Category
	err := r.db.First(&category, id).Error
	if err != nil {
		return nil, err
	}
	return &category, nil
}

func (r *CategoryRepository) Update(category *model.Category) error {
	return r.db.Save(category).Error
}

func (r *CategoryRepository) Delete(id uint) error {
	return r.db.Delete(&model.Category{}, id).Error
}

func (r *CategoryRepository) List(p *Pagination) ([]model.Category, int64, error) {
	var categories []model.Category
	var total int64

	r.db.Model(&model.Category{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&categories).Error
	return categories, total, err
}

func (r *CategoryRepository) ListByParentID(parentID uint) ([]model.Category, error) {
	var categories []model.Category
	err := r.db.Where("parent_id = ?", parentID).Find(&categories).Error
	return categories, err
}

func (r *CategoryRepository) ListByMerchantID(merchantID uint) ([]model.Category, error) {
	var categories []model.Category
	err := r.db.Where("merchant_id = ?", merchantID).Find(&categories).Error
	return categories, err
}
