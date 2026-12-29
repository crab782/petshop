package repository

import (
	"context"

	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type OrderHubRepository interface {
	WithTx(tx *gorm.DB) OrderHubRepository
	GetAccount(ctx context.Context, orderID uint) (*model.EscrowAccount, error)
	ListTransactions(ctx context.Context, merchantID uint) ([]model.EscrowAccount, error)
	CreateAccount(ctx context.Context, a *model.EscrowAccount) error
	UpdateAccount(ctx context.Context, a *model.EscrowAccount) error
}

type gormOrderHubRepository struct{ db *gorm.DB }

func NewOrderHubRepository(db *gorm.DB) OrderHubRepository {
	return &gormOrderHubRepository{db: db}
}

func (r *gormOrderHubRepository) WithTx(tx *gorm.DB) OrderHubRepository {
	return &gormOrderHubRepository{db: tx}
}

func (r *gormOrderHubRepository) GetAccount(ctx context.Context, orderID uint) (*model.EscrowAccount, error) {
	var out model.EscrowAccount
	err := r.db.WithContext(ctx).Where("order_id = ?", orderID).First(&out).Error
	if err == gorm.ErrRecordNotFound {
		return nil, nil
	}
	return &out, err
}

func (r *gormOrderHubRepository) ListTransactions(ctx context.Context, merchantID uint) ([]model.EscrowAccount, error) {
	var out []model.EscrowAccount
	q := r.db.WithContext(ctx)
	if merchantID > 0 {
		q = q.Where("merchant_id = ?", merchantID)
	}
	err := q.Order("id desc").Find(&out).Error
	return out, err
}

func (r *gormOrderHubRepository) CreateAccount(ctx context.Context, a *model.EscrowAccount) error {
	return r.db.WithContext(ctx).Create(a).Error
}

func (r *gormOrderHubRepository) UpdateAccount(ctx context.Context, a *model.EscrowAccount) error {
	return r.db.WithContext(ctx).Save(a).Error
}
