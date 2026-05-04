package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type ActivityRepository struct {
	db *gorm.DB
}

func NewActivityRepository(db *gorm.DB) *ActivityRepository {
	return &ActivityRepository{db: db}
}

func (r *ActivityRepository) Create(activity *model.Activity) error {
	return r.db.Create(activity).Error
}

func (r *ActivityRepository) GetByID(id uint) (*model.Activity, error) {
	var activity model.Activity
	err := r.db.First(&activity, id).Error
	if err != nil {
		return nil, err
	}
	return &activity, nil
}

func (r *ActivityRepository) Update(activity *model.Activity) error {
	return r.db.Save(activity).Error
}

func (r *ActivityRepository) Delete(id uint) error {
	return r.db.Delete(&model.Activity{}, id).Error
}

func (r *ActivityRepository) List(p *Pagination) ([]model.Activity, int64, error) {
	var activities []model.Activity
	var total int64

	r.db.Model(&model.Activity{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&activities).Error
	return activities, total, err
}

func (r *ActivityRepository) ListByStatus(status int, p *Pagination) ([]model.Activity, int64, error) {
	var activities []model.Activity
	var total int64

	r.db.Model(&model.Activity{}).Where("status = ?", status).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("status = ?", status).Find(&activities).Error
	return activities, total, err
}
