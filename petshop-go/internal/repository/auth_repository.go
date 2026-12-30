package repository

import (
	"context"
	"errors"

	"petshop-go/internal/model"

	"gorm.io/gorm"
)

// AuthRepository is the data access contract used by the auth module.
type AuthRepository interface {
	FindUserByPhone(ctx context.Context, phone string) (*model.User, error)
	FindUserByEmail(ctx context.Context, email string) (*model.User, error)
	FindUserByWechatOpenID(ctx context.Context, openID string) (*model.User, error)
	FindUserByID(ctx context.Context, id uint) (*model.User, error)
	UserPhoneExistsExcept(ctx context.Context, phone string, exceptID uint) (bool, error)
	CreateUser(ctx context.Context, user *model.User) error
	UpdateUser(ctx context.Context, user *model.User) error

	FindMerchantByPhone(ctx context.Context, phone string) (*model.Merchant, error)
	FindMerchantByEmail(ctx context.Context, email string) (*model.Merchant, error)
	FindMerchantByID(ctx context.Context, id uint) (*model.Merchant, error)
	CreateMerchant(ctx context.Context, merchant *model.Merchant) error

	FindAdminByUsername(ctx context.Context, username string) (*model.Admin, error)
	FindAdminByID(ctx context.Context, id uint) (*model.Admin, error)
	CreateAdmin(ctx context.Context, admin *model.Admin) error

	FindMerchantUserByPhone(ctx context.Context, phone string) (*model.MerchantUser, error)
	FindMerchantUserByEmail(ctx context.Context, email string) (*model.MerchantUser, error)
	FindMerchantUserByUsername(ctx context.Context, username string) (*model.MerchantUser, error)
	CreateMerchantUser(ctx context.Context, user *model.MerchantUser) error
}

type gormAuthRepository struct {
	db *gorm.DB
}

func NewAuthRepository(db *gorm.DB) AuthRepository {
	return &gormAuthRepository{db: db}
}

func first[T any](db *gorm.DB) (*T, error) {
	var out T
	err := db.First(&out).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &out, nil
}

func (r *gormAuthRepository) FindUserByPhone(ctx context.Context, phone string) (*model.User, error) {
	return first[model.User](r.db.WithContext(ctx).Where("phone = ?", phone))
}

func (r *gormAuthRepository) FindUserByEmail(ctx context.Context, email string) (*model.User, error) {
	return first[model.User](r.db.WithContext(ctx).Where("email = ?", email))
}

func (r *gormAuthRepository) FindUserByWechatOpenID(ctx context.Context, openID string) (*model.User, error) {
	return first[model.User](r.db.WithContext(ctx).Where("wechat_open_id = ?", openID))
}

func (r *gormAuthRepository) FindUserByID(ctx context.Context, id uint) (*model.User, error) {
	return first[model.User](r.db.WithContext(ctx).Where("id = ?", id))
}

func (r *gormAuthRepository) UserPhoneExistsExcept(ctx context.Context, phone string, exceptID uint) (bool, error) {
	var count int64
	q := r.db.WithContext(ctx).Model(&model.User{}).Where("phone = ?", phone)
	if exceptID != 0 {
		q = q.Where("id <> ?", exceptID)
	}
	if err := q.Count(&count).Error; err != nil {
		return false, err
	}
	return count > 0, nil
}

func (r *gormAuthRepository) CreateUser(ctx context.Context, user *model.User) error {
	return r.db.WithContext(ctx).Create(user).Error
}

func (r *gormAuthRepository) UpdateUser(ctx context.Context, user *model.User) error {
	return r.db.WithContext(ctx).Save(user).Error
}

func (r *gormAuthRepository) FindMerchantByPhone(ctx context.Context, phone string) (*model.Merchant, error) {
	return first[model.Merchant](r.db.WithContext(ctx).Where("phone = ?", phone))
}

func (r *gormAuthRepository) FindMerchantByEmail(ctx context.Context, email string) (*model.Merchant, error) {
	return first[model.Merchant](r.db.WithContext(ctx).Where("email = ?", email))
}

func (r *gormAuthRepository) FindMerchantByID(ctx context.Context, id uint) (*model.Merchant, error) {
	return first[model.Merchant](r.db.WithContext(ctx).Where("id = ?", id))
}

func (r *gormAuthRepository) CreateMerchant(ctx context.Context, merchant *model.Merchant) error {
	return r.db.WithContext(ctx).Create(merchant).Error
}

func (r *gormAuthRepository) FindAdminByUsername(ctx context.Context, username string) (*model.Admin, error) {
	return first[model.Admin](r.db.WithContext(ctx).Where("username = ?", username))
}

func (r *gormAuthRepository) FindAdminByID(ctx context.Context, id uint) (*model.Admin, error) {
	return first[model.Admin](r.db.WithContext(ctx).Where("id = ?", id))
}

func (r *gormAuthRepository) CreateAdmin(ctx context.Context, admin *model.Admin) error {
	return r.db.WithContext(ctx).Create(admin).Error
}

func (r *gormAuthRepository) FindMerchantUserByPhone(ctx context.Context, phone string) (*model.MerchantUser, error) {
	return first[model.MerchantUser](r.db.WithContext(ctx).Where("phone = ?", phone))
}

func (r *gormAuthRepository) FindMerchantUserByEmail(ctx context.Context, email string) (*model.MerchantUser, error) {
	return first[model.MerchantUser](r.db.WithContext(ctx).Where("email = ?", email))
}

func (r *gormAuthRepository) FindMerchantUserByUsername(ctx context.Context, username string) (*model.MerchantUser, error) {
	return first[model.MerchantUser](r.db.WithContext(ctx).Where("username = ?", username))
}

func (r *gormAuthRepository) CreateMerchantUser(ctx context.Context, user *model.MerchantUser) error {
	return r.db.WithContext(ctx).Create(user).Error
}
