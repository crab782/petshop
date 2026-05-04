package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type FavoriteRepository struct {
	db *gorm.DB
}

func NewFavoriteRepository(db *gorm.DB) *FavoriteRepository {
	return &FavoriteRepository{db: db}
}

func (r *FavoriteRepository) Create(favorite *model.Favorite) error {
	return r.db.Create(favorite).Error
}

func (r *FavoriteRepository) GetByID(id uint) (*model.Favorite, error) {
	var favorite model.Favorite
	err := r.db.First(&favorite, id).Error
	if err != nil {
		return nil, err
	}
	return &favorite, nil
}

func (r *FavoriteRepository) Update(favorite *model.Favorite) error {
	return r.db.Save(favorite).Error
}

func (r *FavoriteRepository) Delete(id uint) error {
	return r.db.Delete(&model.Favorite{}, id).Error
}

func (r *FavoriteRepository) ListByUserID(userID uint, p *Pagination) ([]model.Favorite, int64, error) {
	var favorites []model.Favorite
	var total int64

	r.db.Model(&model.Favorite{}).Where("user_id = ?", userID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("user_id = ?", userID).Find(&favorites).Error
	return favorites, total, err
}

func (r *FavoriteRepository) List(p *Pagination) ([]model.Favorite, int64, error) {
	var favorites []model.Favorite
	var total int64

	r.db.Model(&model.Favorite{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&favorites).Error
	return favorites, total, err
}
