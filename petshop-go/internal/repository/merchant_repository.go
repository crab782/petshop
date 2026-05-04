package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type MerchantRepository struct {
	db *gorm.DB
}

func NewMerchantRepository(db *gorm.DB) *MerchantRepository {
	return &MerchantRepository{db: db}
}

func (r *MerchantRepository) Create(merchant *model.Merchant) error {
	return r.db.Create(merchant).Error
}

func (r *MerchantRepository) GetByID(id uint) (*model.Merchant, error) {
	var merchant model.Merchant
	err := r.db.First(&merchant, id).Error
	if err != nil {
		return nil, err
	}
	return &merchant, nil
}

func (r *MerchantRepository) GetByName(name string) (*model.Merchant, error) {
	var merchant model.Merchant
	err := r.db.Where("name = ?", name).First(&merchant).Error
	if err != nil {
		return nil, err
	}
	return &merchant, nil
}

func (r *MerchantRepository) GetByPhone(phone string) (*model.Merchant, error) {
	var merchant model.Merchant
	err := r.db.Where("phone = ?", phone).First(&merchant).Error
	if err != nil {
		return nil, err
	}
	return &merchant, nil
}

func (r *MerchantRepository) Update(merchant *model.Merchant) error {
	return r.db.Save(merchant).Error
}

func (r *MerchantRepository) Delete(id uint) error {
	return r.db.Delete(&model.Merchant{}, id).Error
}

func (r *MerchantRepository) List(p *Pagination) ([]model.Merchant, int64, error) {
	var merchants []model.Merchant
	var total int64

	r.db.Model(&model.Merchant{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&merchants).Error
	return merchants, total, err
}

func (r *MerchantRepository) ListByStatus(status int, p *Pagination) ([]model.Merchant, int64, error) {
	var merchants []model.Merchant
	var total int64

	r.db.Model(&model.Merchant{}).Where("status = ?", status).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("status = ?", status).Find(&merchants).Error
	return merchants, total, err
}
