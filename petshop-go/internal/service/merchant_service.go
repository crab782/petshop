package service

import (
	"context"

	"petshop-go/internal/db"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"

	"gorm.io/gorm"
)

type MerchantService struct {
	repo repository.MerchantRepository
	db   *gorm.DB
}

func NewMerchantService(repo repository.MerchantRepository, database *gorm.DB) *MerchantService {
	return &MerchantService{repo: repo, db: database}
}

func (s *MerchantService) Get(ctx context.Context, id uint) (*model.Merchant, error) {
	return s.repo.Get(ctx, id)
}

func (s *MerchantService) List(ctx context.Context) ([]model.Merchant, error) {
	return s.repo.List(ctx)
}

func (s *MerchantService) Create(ctx context.Context, m *model.Merchant) error {
	if s.db == nil {
		return s.repo.Create(ctx, m)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).Create(ctx, m)
	})
}

func (s *MerchantService) Update(ctx context.Context, m *model.Merchant) error {
	if s.db == nil {
		return s.repo.Update(ctx, m)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).Update(ctx, m)
	})
}

func (s *MerchantService) Delete(ctx context.Context, id uint) error {
	if s.db == nil {
		return s.repo.Delete(ctx, id)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).Delete(ctx, id)
	})
}
