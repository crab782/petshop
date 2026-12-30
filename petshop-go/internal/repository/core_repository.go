package repository

import (
	"context"
	"errors"

	"petshop-go/internal/model"

	"gorm.io/gorm"
)

type CoreRepository interface {
	WithTx(tx *gorm.DB) CoreRepository
	// Pet
	CreatePet(ctx context.Context, p *model.Pet) error
	ListPetsByUser(ctx context.Context, userID uint) ([]model.Pet, error)
	GetPet(ctx context.Context, id uint) (*model.Pet, error)
	UpdatePet(ctx context.Context, p *model.Pet) error
	DeletePet(ctx context.Context, id uint) error
	// Product
	CreateProduct(ctx context.Context, p *model.Product) error
	ListProducts(ctx context.Context, merchantID uint) ([]model.Product, error)
	GetProduct(ctx context.Context, id uint) (*model.Product, error)
	UpdateProduct(ctx context.Context, p *model.Product) error
	DeleteProduct(ctx context.Context, id uint) error
	// Order
	CreateOrder(ctx context.Context, o *model.Order) error
	ListOrders(ctx context.Context, userID, merchantID uint) ([]model.Order, error)
	GetOrder(ctx context.Context, id uint) (*model.Order, error)
	UpdateOrder(ctx context.Context, o *model.Order) error
	DeleteOrder(ctx context.Context, id uint) error
	// Appointment
	CreateAppointment(ctx context.Context, a *model.Appointment) error
	ListAppointments(ctx context.Context, userID, merchantID uint) ([]model.Appointment, error)
	GetAppointment(ctx context.Context, id uint) (*model.Appointment, error)
	UpdateAppointment(ctx context.Context, a *model.Appointment) error
	// Address
	CreateAddress(ctx context.Context, a *model.Address) error
	ListAddressesByUser(ctx context.Context, userID uint) ([]model.Address, error)
	GetAddress(ctx context.Context, id uint) (*model.Address, error)
	UpdateAddress(ctx context.Context, a *model.Address) error
	DeleteAddress(ctx context.Context, id uint) error
	ClearDefaultAddressByUser(ctx context.Context, userID uint) error
}

type gormCoreRepository struct{ db *gorm.DB }

func (r *gormCoreRepository) WithTx(tx *gorm.DB) CoreRepository {
	return &gormCoreRepository{db: tx}
}

func NewCoreRepository(db *gorm.DB) CoreRepository { return &gormCoreRepository{db: db} }

func (r *gormCoreRepository) CreatePet(ctx context.Context, p *model.Pet) error {
	return r.db.WithContext(ctx).Create(p).Error
}
func (r *gormCoreRepository) ListPetsByUser(ctx context.Context, userID uint) ([]model.Pet, error) {
	var out []model.Pet
	q := r.db.WithContext(ctx)
	if userID > 0 {
		q = q.Where("user_id = ?", userID)
	}
	err := q.Order("id desc").Find(&out).Error
	return out, err
}
func (r *gormCoreRepository) GetPet(ctx context.Context, id uint) (*model.Pet, error) {
	var out model.Pet
	err := r.db.WithContext(ctx).First(&out, id).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	if err == nil {
		out.Remark = out.Description
	}
	return &out, err
}
func (r *gormCoreRepository) UpdatePet(ctx context.Context, p *model.Pet) error {
	return r.db.WithContext(ctx).Save(p).Error
}
func (r *gormCoreRepository) DeletePet(ctx context.Context, id uint) error {
	return r.db.WithContext(ctx).Delete(&model.Pet{}, id).Error
}

func (r *gormCoreRepository) CreateProduct(ctx context.Context, p *model.Product) error {
	return r.db.WithContext(ctx).Create(p).Error
}
func (r *gormCoreRepository) ListProducts(ctx context.Context, merchantID uint) ([]model.Product, error) {
	var out []model.Product
	q := r.db.WithContext(ctx)
	if merchantID > 0 {
		q = q.Where("merchant_id = ?", merchantID)
	}
	err := q.Order("id desc").Find(&out).Error
	return out, err
}
func (r *gormCoreRepository) GetProduct(ctx context.Context, id uint) (*model.Product, error) {
	var out model.Product
	err := r.db.WithContext(ctx).First(&out, id).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	return &out, err
}
func (r *gormCoreRepository) UpdateProduct(ctx context.Context, p *model.Product) error {
	return r.db.WithContext(ctx).Save(p).Error
}
func (r *gormCoreRepository) DeleteProduct(ctx context.Context, id uint) error {
	return r.db.WithContext(ctx).Delete(&model.Product{}, id).Error
}

func (r *gormCoreRepository) CreateOrder(ctx context.Context, o *model.Order) error {
	return r.db.WithContext(ctx).Create(o).Error
}
func (r *gormCoreRepository) ListOrders(ctx context.Context, userID, merchantID uint) ([]model.Order, error) {
	var out []model.Order
	q := r.db.WithContext(ctx)
	if userID > 0 {
		q = q.Where("user_id = ?", userID)
	}
	if merchantID > 0 {
		q = q.Where("merchant_id = ?", merchantID)
	}
	err := q.Order("id desc").Find(&out).Error
	return out, err
}
func (r *gormCoreRepository) GetOrder(ctx context.Context, id uint) (*model.Order, error) {
	var out model.Order
	err := r.db.WithContext(ctx).First(&out, id).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	return &out, err
}
func (r *gormCoreRepository) UpdateOrder(ctx context.Context, o *model.Order) error {
	return r.db.WithContext(ctx).Save(o).Error
}
func (r *gormCoreRepository) DeleteOrder(ctx context.Context, id uint) error {
	return r.db.WithContext(ctx).Delete(&model.Order{}, id).Error
}

func (r *gormCoreRepository) CreateAppointment(ctx context.Context, a *model.Appointment) error {
	return r.db.WithContext(ctx).Create(a).Error
}
func (r *gormCoreRepository) ListAppointments(ctx context.Context, userID, merchantID uint) ([]model.Appointment, error) {
	var out []model.Appointment
	q := r.db.WithContext(ctx)
	if userID > 0 {
		q = q.Where("user_id = ?", userID)
	}
	if merchantID > 0 {
		q = q.Where("merchant_id = ?", merchantID)
	}
	err := q.Order("id desc").Find(&out).Error
	return out, err
}
func (r *gormCoreRepository) GetAppointment(ctx context.Context, id uint) (*model.Appointment, error) {
	var out model.Appointment
	err := r.db.WithContext(ctx).First(&out, id).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	return &out, err
}
func (r *gormCoreRepository) UpdateAppointment(ctx context.Context, a *model.Appointment) error {
	return r.db.WithContext(ctx).Save(a).Error
}


func (r *gormCoreRepository) CreateAddress(ctx context.Context, a *model.Address) error {
	return r.db.WithContext(ctx).Create(a).Error
}
func (r *gormCoreRepository) ListAddressesByUser(ctx context.Context, userID uint) ([]model.Address, error) {
	var out []model.Address
	q := r.db.WithContext(ctx)
	if userID > 0 {
		q = q.Where("user_id = ?", userID)
	}
	err := q.Order("id desc").Find(&out).Error
	return out, err
}
func (r *gormCoreRepository) GetAddress(ctx context.Context, id uint) (*model.Address, error) {
	var out model.Address
	err := r.db.WithContext(ctx).First(&out, id).Error
	if err == gorm.ErrRecordNotFound {
		return nil, nil
	}
	return &out, err
}
func (r *gormCoreRepository) UpdateAddress(ctx context.Context, a *model.Address) error {
	return r.db.WithContext(ctx).Save(a).Error
}
func (r *gormCoreRepository) DeleteAddress(ctx context.Context, id uint) error {
	return r.db.WithContext(ctx).Delete(&model.Address{}, id).Error
}
func (r *gormCoreRepository) ClearDefaultAddressByUser(ctx context.Context, userID uint) error {
	return r.db.WithContext(ctx).Model(&model.Address{}).Where("user_id = ?", userID).Update("is_default", false).Error
}
