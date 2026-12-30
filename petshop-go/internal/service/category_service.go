package service

import (
	"context"
	"strings"

	"petshop-go/internal/db"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/pkg/apperr"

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
	if strings.TrimSpace(c.Name) == "" {
		return apperr.BadRequest("分类名称不能为空")
	}
	if strings.TrimSpace(c.Code) == "" {
		return apperr.BadRequest("分类代码不能为空")
	}
	exists, err := s.repo.CodeExists(ctx, c.Code, 0)
	if err != nil {
		return err
	}
	if exists {
		return apperr.BadRequest("分类代码已存在")
	}
	if c.Status == "" {
		c.Status = "enabled"
	}
	c.Enabled = c.Status == "enabled"
	if c.Level == nil {
		level := 1
		c.Level = &level
	}
	if c.MerchantID == nil {
		merchantID := uint(0)
		c.MerchantID = &merchantID
	}
	if s.db == nil {
		return s.repo.Create(ctx, c)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).Create(ctx, c)
	})
}

func (s *CategoryService) Update(ctx context.Context, c *model.Category) error {
	existing, err := s.repo.Get(ctx, c.ID)
	if err != nil {
		return err
	}
	if existing == nil {
		return apperr.NotFound("分类不存在")
	}
	if c.Name != "" {
		existing.Name = c.Name
	}
	if c.Code != "" {
		exists, err := s.repo.CodeExists(ctx, c.Code, c.ID)
		if err != nil {
			return err
		}
		if exists {
			return apperr.BadRequest("分类代码已存在")
		}
		existing.Code = c.Code
	}
	if c.ParentID != nil {
		existing.ParentID = c.ParentID
	}
	if c.Level != nil {
		existing.Level = c.Level
	}
	if c.MerchantID != nil {
		existing.MerchantID = c.MerchantID
	}
	if c.Icon != "" {
		existing.Icon = c.Icon
	}
	if c.Description != "" {
		existing.Description = c.Description
	}
	if c.Sort != 0 {
		existing.Sort = c.Sort
	}
	if c.SortOrder != 0 {
		existing.SortOrder = c.SortOrder
		existing.Sort = c.SortOrder
	}
	if c.Status != "" {
		existing.Status = c.Status
		existing.Enabled = c.Status == "enabled"
	}
	if c.SpecialRules != "" {
		existing.SpecialRules = c.SpecialRules
	}
	if c.Metadata != "" {
		existing.Metadata = c.Metadata
	}
	c = existing
	if s.db == nil {
		return s.repo.Update(ctx, c)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).Update(ctx, c)
	})
}

func (s *CategoryService) Delete(ctx context.Context, id uint) error {
	existing, err := s.repo.Get(ctx, id)
	if err != nil {
		return err
	}
	if existing == nil {
		return apperr.BadRequest("分类不存在")
	}
	hasChildren, err := s.repo.HasChildren(ctx, id)
	if err != nil {
		return err
	}
	if hasChildren {
		return apperr.BadRequest("分类存在子分类，无法删除")
	}
	if s.db == nil {
		return s.repo.Delete(ctx, id)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		return s.repo.WithTx(tx).Delete(ctx, id)
	})
}

func (s *CategoryService) Toggle(ctx context.Context, id uint) (*model.Category, error) {
	existing, err := s.repo.Get(ctx, id)
	if err != nil {
		return nil, err
	}
	if existing == nil {
		return nil, apperr.NotFound("分类不存在")
	}
	if s.db == nil {
		return s.repo.Toggle(ctx, id)
	}
	var out *model.Category
	err = db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		var err error
		out, err = s.repo.WithTx(tx).Toggle(ctx, id)
		return err
	})
	return out, err
}
