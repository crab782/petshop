package repository

import (
	"context"
	"errors"

	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type CategoryRepository interface {
	WithTx(tx *gorm.DB) CategoryRepository
	List(ctx context.Context, enabled *bool, level *int, parentID *uint) ([]model.Category, error)
	Get(ctx context.Context, id uint) (*model.Category, error)
	Create(ctx context.Context, c *model.Category) error
	Update(ctx context.Context, c *model.Category) error
	Delete(ctx context.Context, id uint) error
	Toggle(ctx context.Context, id uint) (*model.Category, error)
	CodeExists(ctx context.Context, code string, exceptID uint) (bool, error)
	HasChildren(ctx context.Context, id uint) (bool, error)
}

type gormCategoryRepository struct{ db *gorm.DB }

func (r *gormCategoryRepository) WithTx(tx *gorm.DB) CategoryRepository {
	return &gormCategoryRepository{db: tx}
}

func NewCategoryRepository(db *gorm.DB) CategoryRepository {
	return &gormCategoryRepository{db: db}
}

func (r *gormCategoryRepository) List(ctx context.Context, enabled *bool, level *int, parentID *uint) ([]model.Category, error) {
	var out []model.Category
	q := r.db.WithContext(ctx)
	if enabled != nil {
		q = q.Where("enabled = ?", *enabled)
	}
	if level != nil {
		q = q.Where("level = ?", *level)
	}
	if parentID != nil {
		q = q.Where("parent_id = ?", *parentID)
	}
	err := q.Order("sort_order asc, id asc").Find(&out).Error
	return out, err
}

func (r *gormCategoryRepository) Get(ctx context.Context, id uint) (*model.Category, error) {
	var out model.Category
	err := r.db.WithContext(ctx).First(&out, id).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	return &out, err
}

func (r *gormCategoryRepository) Create(ctx context.Context, c *model.Category) error {
	return r.db.WithContext(ctx).Create(c).Error
}

func (r *gormCategoryRepository) Update(ctx context.Context, c *model.Category) error {
	return r.db.WithContext(ctx).Save(c).Error
}

func (r *gormCategoryRepository) Delete(ctx context.Context, id uint) error {
	return r.db.WithContext(ctx).Delete(&model.Category{}, id).Error
}

func (r *gormCategoryRepository) Toggle(ctx context.Context, id uint) (*model.Category, error) {
	c, err := r.Get(ctx, id)
	if err != nil || c == nil {
		return c, err
	}
	c.Enabled = !c.Enabled
	if c.Enabled {
		c.Status = "enabled"
	} else {
		c.Status = "disabled"
	}
	if err := r.Update(ctx, c); err != nil {
		return nil, err
	}
	return c, nil
}

func (r *gormCategoryRepository) CodeExists(ctx context.Context, code string, exceptID uint) (bool, error) {
	if code == "" {
		return false, nil
	}
	var count int64
	q := r.db.WithContext(ctx).Model(&model.Category{}).Where("code = ?", code)
	if exceptID != 0 {
		q = q.Where("id <> ?", exceptID)
	}
	err := q.Count(&count).Error
	return count > 0, err
}

func (r *gormCategoryRepository) HasChildren(ctx context.Context, id uint) (bool, error) {
	var count int64
	err := r.db.WithContext(ctx).Model(&model.Category{}).Where("parent_id = ?", id).Count(&count).Error
	return count > 0, err
}
