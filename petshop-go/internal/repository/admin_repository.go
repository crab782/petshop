package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type AdminRepository struct {
	db *gorm.DB
}

func NewAdminRepository(db *gorm.DB) *AdminRepository {
	return &AdminRepository{db: db}
}

func (r *AdminRepository) Create(admin *model.Admin) error {
	return r.db.Create(admin).Error
}

func (r *AdminRepository) GetByID(id uint) (*model.Admin, error) {
	var admin model.Admin
	err := r.db.First(&admin, id).Error
	if err != nil {
		return nil, err
	}
	return &admin, nil
}

func (r *AdminRepository) GetByUsername(username string) (*model.Admin, error) {
	var admin model.Admin
	err := r.db.Where("username = ?", username).First(&admin).Error
	if err != nil {
		return nil, err
	}
	return &admin, nil
}

func (r *AdminRepository) Update(admin *model.Admin) error {
	return r.db.Save(admin).Error
}

func (r *AdminRepository) Delete(id uint) error {
	return r.db.Delete(&model.Admin{}, id).Error
}

func (r *AdminRepository) List(p *Pagination) ([]model.Admin, int64, error) {
	var admins []model.Admin
	var total int64

	r.db.Model(&model.Admin{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&admins).Error
	return admins, total, err
}
