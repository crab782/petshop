package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type AddressRepository struct {
	db *gorm.DB
}

func NewAddressRepository(db *gorm.DB) *AddressRepository {
	return &AddressRepository{db: db}
}

func (r *AddressRepository) Create(address *model.Address) error {
	return r.db.Create(address).Error
}

func (r *AddressRepository) GetByID(id uint) (*model.Address, error) {
	var address model.Address
	err := r.db.First(&address, id).Error
	if err != nil {
		return nil, err
	}
	return &address, nil
}

func (r *AddressRepository) Update(address *model.Address) error {
	return r.db.Save(address).Error
}

func (r *AddressRepository) Delete(id uint) error {
	return r.db.Delete(&model.Address{}, id).Error
}

func (r *AddressRepository) ListByUserID(userID uint, p *Pagination) ([]model.Address, int64, error) {
	var addresses []model.Address
	var total int64

	r.db.Model(&model.Address{}).Where("user_id = ?", userID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("user_id = ?", userID).Find(&addresses).Error
	return addresses, total, err
}

func (r *AddressRepository) List(p *Pagination) ([]model.Address, int64, error) {
	var addresses []model.Address
	var total int64

	r.db.Model(&model.Address{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&addresses).Error
	return addresses, total, err
}
