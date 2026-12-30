package service

import (
	"context"

	"petshop-go/internal/db"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/pkg/apperr"

	"gorm.io/gorm"
)

type CoreService struct {
	repo repository.CoreRepository
	db   *gorm.DB
}

func NewCoreService(repo repository.CoreRepository, database *gorm.DB) *CoreService {
	return &CoreService{repo: repo, db: database}
}

// Pet
func (s *CoreService) ListPets(ctx context.Context, userID uint) ([]model.Pet, error) {
	return s.repo.ListPetsByUser(ctx, userID)
}
func (s *CoreService) CreatePet(ctx context.Context, p *model.Pet) error {
	if p.UserID == 0 {
		return apperr.BadRequest("userId is required")
	}
	if p.Name == "" {
		return apperr.BadRequest("name is required")
	}
	if p.Type == "" {
		return apperr.BadRequest("type is required")
	}
	if p.Description == "" {
		p.Description = p.Remark
	}
	if p.Gender == "" {
		p.Gender = "male"
	}
	if s.db == nil {
		return s.repo.CreatePet(ctx, p)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).CreatePet(ctx, p) })
}
func (s *CoreService) GetPet(ctx context.Context, id uint) (*model.Pet, error) {
	return s.repo.GetPet(ctx, id)
}
func (s *CoreService) UpdatePet(ctx context.Context, p *model.Pet) error {
	if s.db == nil {
		return s.repo.UpdatePet(ctx, p)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).UpdatePet(ctx, p) })
}
func (s *CoreService) DeletePet(ctx context.Context, id uint) error {
	if s.db == nil {
		return s.repo.DeletePet(ctx, id)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).DeletePet(ctx, id) })
}

// Product
func (s *CoreService) ListProducts(ctx context.Context, merchantID uint) ([]model.Product, error) {
	return s.repo.ListProducts(ctx, merchantID)
}
func (s *CoreService) CreateProduct(ctx context.Context, p *model.Product) error {
	if p.MerchantID == 0 {
		return apperr.BadRequest("merchantId is required")
	}
	if p.Name == "" {
		return apperr.BadRequest("name is required")
	}
	if p.Price < 0 {
		return apperr.BadRequest("price must not be negative")
	}
	if p.Stock < 0 {
		return apperr.BadRequest("stock must not be negative")
	}
	if s.db == nil {
		return s.repo.CreateProduct(ctx, p)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).CreateProduct(ctx, p) })
}
func (s *CoreService) GetProduct(ctx context.Context, id uint) (*model.Product, error) {
	return s.repo.GetProduct(ctx, id)
}
func (s *CoreService) UpdateProduct(ctx context.Context, p *model.Product) error {
	if s.db == nil {
		return s.repo.UpdateProduct(ctx, p)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).UpdateProduct(ctx, p) })
}
func (s *CoreService) DeleteProduct(ctx context.Context, id uint) error {
	if s.db == nil {
		return s.repo.DeleteProduct(ctx, id)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).DeleteProduct(ctx, id) })
}

// Order
func (s *CoreService) ListOrders(ctx context.Context, userID, merchantID uint) ([]model.Order, error) {
	return s.repo.ListOrders(ctx, userID, merchantID)
}
func (s *CoreService) CreateOrder(ctx context.Context, o *model.Order) error {
	if o.UserID == 0 {
		return apperr.BadRequest("userId is required")
	}
	if o.MerchantID == 0 {
		return apperr.BadRequest("merchantId is required")
	}
	if o.TotalPrice < 0 {
		return apperr.BadRequest("totalPrice must not be negative")
	}
	if o.Quantity < 0 {
		return apperr.BadRequest("quantity must not be negative")
	}
	if o.ShippingAddress == "" {
		o.ShippingAddress = "待填写"
	}
	if o.Status == "" {
		o.Status = "pending"
	}
	if s.db == nil {
		return s.repo.CreateOrder(ctx, o)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).CreateOrder(ctx, o) })
}
func (s *CoreService) GetOrder(ctx context.Context, id uint) (*model.Order, error) {
	return s.repo.GetOrder(ctx, id)
}
func (s *CoreService) UpdateOrder(ctx context.Context, o *model.Order) error {
	if s.db == nil {
		return s.repo.UpdateOrder(ctx, o)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).UpdateOrder(ctx, o) })
}
func (s *CoreService) DeleteOrder(ctx context.Context, id uint) error {
	if s.db == nil {
		return s.repo.DeleteOrder(ctx, id)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).DeleteOrder(ctx, id) })
}

// Appointment
func (s *CoreService) ListAppointments(ctx context.Context, userID, merchantID uint) ([]model.Appointment, error) {
	return s.repo.ListAppointments(ctx, userID, merchantID)
}
func (s *CoreService) CreateAppointment(ctx context.Context, a *model.Appointment) error {
	if a.UserID == 0 {
		return apperr.BadRequest("userId is required")
	}
	if a.MerchantID == 0 {
		return apperr.BadRequest("merchantId is required")
	}
	if a.PetID == 0 {
		return apperr.BadRequest("petId is required")
	}
	if a.AppointmentTime == "" {
		return apperr.BadRequest("appointmentTime is required")
	}
	if a.ServiceID == 0 {
		a.ServiceID = 1
	}
	if a.Status == "" {
		a.Status = "pending"
	}
	if a.Notes == "" {
		a.Notes = a.Remark
	}
	if s.db == nil {
		return s.repo.CreateAppointment(ctx, a)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).CreateAppointment(ctx, a) })
}
func (s *CoreService) GetAppointment(ctx context.Context, id uint) (*model.Appointment, error) {
	return s.repo.GetAppointment(ctx, id)
}
func (s *CoreService) UpdateAppointment(ctx context.Context, a *model.Appointment) error {
	if s.db == nil {
		return s.repo.UpdateAppointment(ctx, a)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).UpdateAppointment(ctx, a) })
}

// Address
func (s *CoreService) ListAddresses(ctx context.Context, userID uint) ([]model.Address, error) {
	return s.repo.ListAddressesByUser(ctx, userID)
}
func (s *CoreService) CreateAddress(ctx context.Context, a *model.Address) error {
	if s.db == nil {
		return s.repo.CreateAddress(ctx, a)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).CreateAddress(ctx, a) })
}
func (s *CoreService) GetAddress(ctx context.Context, id uint) (*model.Address, error) {
	return s.repo.GetAddress(ctx, id)
}
func (s *CoreService) UpdateAddress(ctx context.Context, a *model.Address) error {
	if s.db == nil {
		return s.repo.UpdateAddress(ctx, a)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).UpdateAddress(ctx, a) })
}
func (s *CoreService) DeleteAddress(ctx context.Context, id uint) error {
	if s.db == nil {
		return s.repo.DeleteAddress(ctx, id)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).DeleteAddress(ctx, id) })
}
func (s *CoreService) ClearDefaultAddresses(ctx context.Context, userID uint) error {
	if s.db == nil {
		return s.repo.ClearDefaultAddressByUser(ctx, userID)
	}
	return db.WithTransaction(ctx, s.db, func(tx *gorm.DB) error { return s.repo.WithTx(tx).ClearDefaultAddressByUser(ctx, userID) })
}
func (s *CoreService) SetDefaultAddress(ctx context.Context, userID, addressID uint) (*model.Address, error) {
	addr, err := s.repo.GetAddress(ctx, addressID)
	if err != nil {
		return nil, err
	}
	if addr == nil || addr.UserID != userID {
		return nil, nil
	}
	if err := s.ClearDefaultAddresses(ctx, userID); err != nil {
		return nil, err
	}
	addr.IsDefault = true
	if err := s.UpdateAddress(ctx, addr); err != nil {
		return nil, err
	}
	return addr, nil
}
