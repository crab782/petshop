package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type ServiceRepository struct {
	db *gorm.DB
}

func NewServiceRepository(db *gorm.DB) *ServiceRepository {
	return &ServiceRepository{db: db}
}

func (r *ServiceRepository) Create(service *model.Service) error {
	return r.db.Create(service).Error
}

func (r *ServiceRepository) GetByID(id uint) (*model.Service, error) {
	var service model.Service
	err := r.db.First(&service, id).Error
	if err != nil {
		return nil, err
	}
	return &service, nil
}

func (r *ServiceRepository) Update(service *model.Service) error {
	return r.db.Save(service).Error
}

func (r *ServiceRepository) Delete(id uint) error {
	return r.db.Delete(&model.Service{}, id).Error
}

func (r *ServiceRepository) ListByMerchantID(merchantID uint, p *Pagination) ([]model.Service, int64, error) {
	var services []model.Service
	var total int64

	r.db.Model(&model.Service{}).Where("merchant_id = ?", merchantID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("merchant_id = ?", merchantID).Find(&services).Error
	return services, total, err
}

func (r *ServiceRepository) ListByCategoryID(categoryID uint, p *Pagination) ([]model.Service, int64, error) {
	var services []model.Service
	var total int64

	r.db.Model(&model.Service{}).Where("category_id = ?", categoryID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("category_id = ?", categoryID).Find(&services).Error
	return services, total, err
}

func (r *ServiceRepository) List(p *Pagination) ([]model.Service, int64, error) {
	var services []model.Service
	var total int64

	r.db.Model(&model.Service{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&services).Error
	return services, total, err
}
