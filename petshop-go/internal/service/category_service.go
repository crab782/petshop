package service

import (
	"context"

	"petshop-go/internal/db"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"

	"gorm.io/gorm"
)

type CategoryService struct {
	repo repository.CategoryRepository
	db   *gorm.DB
}

func NewCategoryService(repo repository.CategoryRepository, database *gorm.DB) *CategoryService {
	return &CategoryService{repo: repo, db: database}
}

func (s *CategoryService) List(ctx context.Context, enabled *bool, level *int, parentID *uint) ([]model.Category, error) {
	return s.repo.List(ctx, enabled, level, parentID)
}

func (s *CategoryService) Get(ctx context.Context, id uint) (*model.Category, error) {
	return s.repo.Get(ctx, id)
}

func (s *CategoryService) Create(ctx context.Context, c *model.Category) error {
	if c.Status == "" {
		c.Status = "enabled"
	}
	c.Enabled = c.Status == "enabled"
	if s.db == nil {
		return s.repo.Create(ctx, c)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).Create(ctx, c)
	})
}

func (s *CategoryService) Update(ctx context.Context, c *model.Category) error {
	if s.db == nil {
		return s.repo.Update(ctx, c)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).Update(ctx, c)
	})
}

func (s *CategoryService) Delete(ctx context.Context, id uint) error {
	if s.db == nil {
		return s.repo.Delete(ctx, id)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).Delete(ctx, id)
	})
}

func (s *CategoryService) Toggle(ctx context.Context, id uint) (*model.Category, error) {
	return s.repo.Toggle(ctx, id)
}
