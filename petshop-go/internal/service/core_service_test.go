package service

import (
	"petshop-go/internal/repository"

	"gorm.io/gorm"

	"context"
	"testing"

	"petshop-go/internal/model"
)

type fakeCoreRepo struct {
	pets []model.Pet
}

func (f *fakeCoreRepo) WithTx(tx *gorm.DB) repository.CoreRepository { return f }

func (f *fakeCoreRepo) CreatePet(ctx context.Context, p *model.Pet) error {
	f.pets = append(f.pets, *p)
	return nil
}
func (f *fakeCoreRepo) ListPetsByUser(ctx context.Context, userID uint) ([]model.Pet, error) {
	var out []model.Pet
	for _, p := range f.pets {
		if userID == 0 || p.UserID == userID {
			out = append(out, p)
		}
	}
	return out, nil
}
func (f *fakeCoreRepo) GetPet(ctx context.Context, id uint) (*model.Pet, error) {
	for i := range f.pets {
		if f.pets[i].ID == id {
			p := f.pets[i]
			return &p, nil
		}
	}
	return nil, nil
}
func (f *fakeCoreRepo) UpdatePet(ctx context.Context, p *model.Pet) error { return nil }
func (f *fakeCoreRepo) DeletePet(ctx context.Context, id uint) error      { return nil }

func (f *fakeCoreRepo) CreateProduct(ctx context.Context, p *model.Product) error { return nil }
func (f *fakeCoreRepo) ListProducts(ctx context.Context, merchantID uint) ([]model.Product, error) {
	return nil, nil
}
func (f *fakeCoreRepo) GetProduct(ctx context.Context, id uint) (*model.Product, error) {
	return nil, nil
}
func (f *fakeCoreRepo) UpdateProduct(ctx context.Context, p *model.Product) error { return nil }
func (f *fakeCoreRepo) DeleteProduct(ctx context.Context, id uint) error          { return nil }

func (f *fakeCoreRepo) CreateOrder(ctx context.Context, o *model.Order) error { return nil }
func (f *fakeCoreRepo) ListOrders(ctx context.Context, userID, merchantID uint) ([]model.Order, error) {
	return nil, nil
}
func (f *fakeCoreRepo) GetOrder(ctx context.Context, id uint) (*model.Order, error) { return nil, nil }
func (f *fakeCoreRepo) UpdateOrder(ctx context.Context, o *model.Order) error       { return nil }
func (f *fakeCoreRepo) DeleteOrder(ctx context.Context, id uint) error              { return nil }

func (f *fakeCoreRepo) CreateAppointment(ctx context.Context, a *model.Appointment) error { return nil }
func (f *fakeCoreRepo) ListAppointments(ctx context.Context, userID, merchantID uint) ([]model.Appointment, error) {
	return nil, nil
}
func (f *fakeCoreRepo) GetAppointment(ctx context.Context, id uint) (*model.Appointment, error) {
	return nil, nil
}
func (f *fakeCoreRepo) UpdateAppointment(ctx context.Context, a *model.Appointment) error { return nil }

func (f *fakeCoreRepo) CreateAddress(ctx context.Context, a *model.Address) error { return nil }
func (f *fakeCoreRepo) ListAddressesByUser(ctx context.Context, userID uint) ([]model.Address, error) {
	return nil, nil
}
func (f *fakeCoreRepo) GetAddress(ctx context.Context, id uint) (*model.Address, error) { return nil, nil }
func (f *fakeCoreRepo) UpdateAddress(ctx context.Context, a *model.Address) error { return nil }
func (f *fakeCoreRepo) DeleteAddress(ctx context.Context, id uint) error { return nil }
func (f *fakeCoreRepo) ClearDefaultAddressByUser(ctx context.Context, userID uint) error { return nil }

func TestCoreServiceCreateAndListPet(t *testing.T) {
	repo := &fakeCoreRepo{}
	svc := NewCoreService(repo, nil)
	pet := &model.Pet{Name: "mimi", UserID: 1, Type: "cat"}
	if err := svc.CreatePet(context.Background(), pet); err != nil {
		t.Fatalf("create: %v", err)
	}
	list, err := svc.ListPets(context.Background(), 1)
	if err != nil {
		t.Fatalf("list: %v", err)
	}
	if len(list) != 1 {
		t.Fatalf("expected 1 pet, got %d", len(list))
	}
}

func TestCoreServiceCreateValidation(t *testing.T) {
	svc := NewCoreService(&fakeCoreRepo{}, nil)

	tests := []struct {
		name string
		run  func() error
	}{
		{"pet missing user", func() error { return svc.CreatePet(context.Background(), &model.Pet{Name: "mimi", Type: "cat"}) }},
		{"pet missing name", func() error { return svc.CreatePet(context.Background(), &model.Pet{UserID: 1, Type: "cat"}) }},
		{"product missing merchant", func() error { return svc.CreateProduct(context.Background(), &model.Product{Name: "food"}) }},
		{"order missing user", func() error { return svc.CreateOrder(context.Background(), &model.Order{MerchantID: 1}) }},
		{"appointment missing time", func() error {
			return svc.CreateAppointment(context.Background(), &model.Appointment{UserID: 1, MerchantID: 1, PetID: 1})
		}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if err := tt.run(); err == nil {
				t.Fatal("expected validation error")
			}
		})
	}
}
