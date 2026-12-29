package service

import (
	"context"

	"petshop-go/internal/db"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"

	"gorm.io/gorm"
)

type OrderHubService struct {
	repo repository.OrderHubRepository
	db   *gorm.DB
}

func NewOrderHubService(repo repository.OrderHubRepository, database *gorm.DB) *OrderHubService {
	return &OrderHubService{repo: repo, db: database}
}

func (s *OrderHubService) GetAccount(ctx context.Context, orderID uint) (*model.EscrowAccount, error) {
	return s.repo.GetAccount(ctx, orderID)
}

func (s *OrderHubService) ListTransactions(ctx context.Context, merchantID uint) ([]model.EscrowAccount, error) {
	return s.repo.ListTransactions(ctx, merchantID)
}

func (s *OrderHubService) CreateAccount(ctx context.Context, a *model.EscrowAccount) error {
	if s.db == nil {
		return s.repo.CreateAccount(ctx, a)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).CreateAccount(ctx, a)
	})
}

func (s *OrderHubService) UpdateAccount(ctx context.Context, a *model.EscrowAccount) error {
	if s.db == nil {
		return s.repo.UpdateAccount(ctx, a)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).UpdateAccount(ctx, a)
	})
}
