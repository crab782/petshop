package repository

import (
	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type ReviewRepository struct {
	db *gorm.DB
}

func NewReviewRepository(db *gorm.DB) *ReviewRepository {
	return &ReviewRepository{db: db}
}

func (r *ReviewRepository) Create(review *model.Review) error {
	return r.db.Create(review).Error
}

func (r *ReviewRepository) GetByID(id uint) (*model.Review, error) {
	var review model.Review
	err := r.db.First(&review, id).Error
	if err != nil {
		return nil, err
	}
	return &review, nil
}

func (r *ReviewRepository) Update(review *model.Review) error {
	return r.db.Save(review).Error
}

func (r *ReviewRepository) Delete(id uint) error {
	return r.db.Delete(&model.Review{}, id).Error
}

func (r *ReviewRepository) ListByMerchantID(merchantID uint, p *Pagination) ([]model.Review, int64, error) {
	var reviews []model.Review
	var total int64

	r.db.Model(&model.Review{}).Where("merchant_id = ?", merchantID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("merchant_id = ?", merchantID).Find(&reviews).Error
	return reviews, total, err
}

func (r *ReviewRepository) ListByUserID(userID uint, p *Pagination) ([]model.Review, int64, error) {
	var reviews []model.Review
	var total int64

	r.db.Model(&model.Review{}).Where("user_id = ?", userID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("user_id = ?", userID).Find(&reviews).Error
	return reviews, total, err
}

func (r *ReviewRepository) ListByServiceID(serviceID uint, p *Pagination) ([]model.Review, int64, error) {
	var reviews []model.Review
	var total int64

	r.db.Model(&model.Review{}).Where("service_id = ?", serviceID).Count(&total)
	err := r.db.Scopes(Paginate(p)).Where("service_id = ?", serviceID).Find(&reviews).Error
	return reviews, total, err
}

func (r *ReviewRepository) List(p *Pagination) ([]model.Review, int64, error) {
	var reviews []model.Review
	var total int64

	r.db.Model(&model.Review{}).Count(&total)
	err := r.db.Scopes(Paginate(p)).Find(&reviews).Error
	return reviews, total, err
}
