package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type PetRepository struct {
	db *gorm.DB
}

func NewPetRepository(db *gorm.DB) *PetRepository {
	return &PetRepository{db: db}
}

func (r *PetRepository) Create(pet *model.Pet) error {
	return r.db.Create(pet).Error
}

func (r *PetRepository) GetByID(id uint) (*model.Pet, error) {
	var pet model.Pet
	err := r.db.First(&pet, id).Error
	if err != nil {
		return nil, err
	}
	return &pet, nil
}

func (r *PetRepository) Update(pet *model.Pet) error {
	return r.db.Save(pet).Error
}

func (r *PetRepository) Delete(id uint) error {
	return r.db.Delete(&model.Pet{}, id).Error
}

func (r *PetRepository) ListByUserID(userID uint, p *Pagination) ([]model.Pet, int64, error) {
	var pets []model.Pet
	var total int64

	r.db.Model(&model.Pet{}).Where("user_id = ?", userID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("user_id = ?", userID).Find(&pets).Error
	return pets, total, err
}

func (r *PetRepository) List(p *Pagination) ([]model.Pet, int64, error) {
	var pets []model.Pet
	var total int64

	r.db.Model(&model.Pet{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&pets).Error
	return pets, total, err
}
