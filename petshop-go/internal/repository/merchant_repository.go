package repository

import (
	"context"

	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type MerchantRepository interface {
	WithTx(tx *gorm.DB) MerchantRepository
	Get(ctx context.Context, id uint) (*model.Merchant, error)
	List(ctx context.Context) ([]model.Merchant, error)
	Create(ctx context.Context, m *model.Merchant) error
	Update(ctx context.Context, m *model.Merchant) error
	Delete(ctx context.Context, id uint) error
}

type gormMerchantRepository struct{ db *gorm.DB }

func NewMerchantRepository(db *gorm.DB) MerchantRepository {
	return &gormMerchantRepository{db: db}
}

func (r *gormMerchantRepository) WithTx(tx *gorm.DB) MerchantRepository {
	return &gormMerchantRepository{db: tx}
}

func (r *gormMerchantRepository) Get(ctx context.Context, id uint) (*model.Merchant, error) {
	var out model.Merchant
	err := r.db.WithContext(ctx).First(&out, id).Error
	if err == gorm.ErrRecordNotFound {
		return nil, nil
	}
	return &out, err
}

func (r *gormMerchantRepository) List(ctx context.Context) ([]model.Merchant, error) {
	var out []model.Merchant
	err := r.db.WithContext(ctx).Order("id desc").Find(&out).Error
	return out, err
}

func (r *gormMerchantRepository) Create(ctx context.Context, m *model.Merchant) error {
	return r.db.WithContext(ctx).Create(m).Error
}

func (r *gormMerchantRepository) Update(ctx context.Context, m *model.Merchant) error {
	return r.db.WithContext(ctx).Save(m).Error
}

func (r *gormMerchantRepository) Delete(ctx context.Context, id uint) error {
	return r.db.WithContext(ctx).Delete(&model.Merchant{}, id).Error
}
