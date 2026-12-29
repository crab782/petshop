package service

import (
	"context"

	"petshop-go/internal/model"
	"petshop-go/internal/repository"
)

type CoreService struct {
	repo repository.CoreRepository
}

func NewCoreService(repo repository.CoreRepository) *CoreService {
	return &CoreService{repo: repo}
}

// Pet
func (s *CoreService) ListPets(ctx context.Context, userID uint) ([]model.Pet, error) {
	return s.repo.ListPetsByUser(ctx, userID)
}
func (s *CoreService) CreatePet(ctx context.Context, p *model.Pet) error { return s.repo.CreatePet(ctx, p) }
func (s *CoreService) GetPet(ctx context.Context, id uint) (*model.Pet, error) { return s.repo.GetPet(ctx, id) }
func (s *CoreService) UpdatePet(ctx context.Context, p *model.Pet) error { return s.repo.UpdatePet(ctx, p) }
func (s *CoreService) DeletePet(ctx context.Context, id uint) error { return s.repo.DeletePet(ctx, id) }

// Product
func (s *CoreService) ListProducts(ctx context.Context, merchantID uint) ([]model.Product, error) {
	return s.repo.ListProducts(ctx, merchantID)
}
func (s *CoreService) CreateProduct(ctx context.Context, p *model.Product) error { return s.repo.CreateProduct(ctx, p) }
func (s *CoreService) GetProduct(ctx context.Context, id uint) (*model.Product, error) { return s.repo.GetProduct(ctx, id) }
func (s *CoreService) UpdateProduct(ctx context.Context, p *model.Product) error { return s.repo.UpdateProduct(ctx, p) }
func (s *CoreService) DeleteProduct(ctx context.Context, id uint) error { return s.repo.DeleteProduct(ctx, id) }

// Order
func (s *CoreService) ListOrders(ctx context.Context, userID, merchantID uint) ([]model.Order, error) {
	return s.repo.ListOrders(ctx, userID, merchantID)
}
func (s *CoreService) CreateOrder(ctx context.Context, o *model.Order) error { return s.repo.CreateOrder(ctx, o) }
func (s *CoreService) GetOrder(ctx context.Context, id uint) (*model.Order, error) { return s.repo.GetOrder(ctx, id) }
func (s *CoreService) UpdateOrder(ctx context.Context, o *model.Order) error { return s.repo.UpdateOrder(ctx, o) }

// Appointment
func (s *CoreService) ListAppointments(ctx context.Context, userID, merchantID uint) ([]model.Appointment, error) {
	return s.repo.ListAppointments(ctx, userID, merchantID)
}
func (s *CoreService) CreateAppointment(ctx context.Context, a *model.Appointment) error { return s.repo.CreateAppointment(ctx, a) }
func (s *CoreService) GetAppointment(ctx context.Context, id uint) (*model.Appointment, error) { return s.repo.GetAppointment(ctx, id) }
func (s *CoreService) UpdateAppointment(ctx context.Context, a *model.Appointment) error { return s.repo.UpdateAppointment(ctx, a) }
