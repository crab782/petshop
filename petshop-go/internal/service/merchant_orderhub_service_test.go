package service

import (
	"context"
	"testing"

	"petshop-go/internal/model"
	"petshop-go/internal/repository"

	"gorm.io/gorm"
)

type fakeMerchantRepo struct {
	items []model.Merchant
}

func (f *fakeMerchantRepo) WithTx(tx *gorm.DB) repository.MerchantRepository { return f }
func (f *fakeMerchantRepo) Get(ctx context.Context, id uint) (*model.Merchant, error) {
	for i := range f.items {
		if f.items[i].ID == id {
			m := f.items[i]
			return &m, nil
		}
	}
	return nil, nil
}
func (f *fakeMerchantRepo) List(ctx context.Context) ([]model.Merchant, error) { return f.items, nil }
func (f *fakeMerchantRepo) Create(ctx context.Context, m *model.Merchant) error {
	f.items = append(f.items, *m)
	return nil
}
func (f *fakeMerchantRepo) Update(ctx context.Context, m *model.Merchant) error { return nil }
func (f *fakeMerchantRepo) Delete(ctx context.Context, id uint) error       { return nil }

type fakeOrderHubRepo struct {
	items []model.EscrowAccount
}

func (f *fakeOrderHubRepo) WithTx(tx *gorm.DB) repository.OrderHubRepository { return f }
func (f *fakeOrderHubRepo) GetAccount(ctx context.Context, orderID uint) (*model.EscrowAccount, error) {
	for i := range f.items {
		if f.items[i].OrderID == orderID {
			a := f.items[i]
			return &a, nil
		}
	}
	return nil, nil
}
func (f *fakeOrderHubRepo) ListTransactions(ctx context.Context, merchantID uint) ([]model.EscrowAccount, error) {
	var out []model.EscrowAccount
	for _, a := range f.items {
		if merchantID == 0 || a.MerchantID == merchantID {
			out = append(out, a)
		}
	}
	return out, nil
}
func (f *fakeOrderHubRepo) CreateAccount(ctx context.Context, a *model.EscrowAccount) error {
	f.items = append(f.items, *a)
	return nil
}
func (f *fakeOrderHubRepo) UpdateAccount(ctx context.Context, a *model.EscrowAccount) error { return nil }

func TestMerchantServiceCreateAndList(t *testing.T) {
	repo := &fakeMerchantRepo{}
	svc := NewMerchantService(repo, nil)
	m := &model.Merchant{Name: "m1"}
	if err := svc.Create(context.Background(), m); err != nil {
		t.Fatalf("create: %v", err)
	}
	list, err := svc.List(context.Background())
	if err != nil {
		t.Fatalf("list: %v", err)
	}
	if len(list) != 1 {
		t.Fatalf("expected 1, got %d", len(list))
	}
}

func TestOrderHubServiceCreateAndList(t *testing.T) {
	repo := &fakeOrderHubRepo{}
	svc := NewOrderHubService(repo, nil)
	a := &model.EscrowAccount{OrderID: 1, MerchantID: 2, Amount: 10}
	if err := svc.CreateAccount(context.Background(), a); err != nil {
		t.Fatalf("create: %v", err)
	}
	got, err := svc.GetAccount(context.Background(), 1)
	if err != nil || got == nil {
		t.Fatalf("get: %v", err)
	}
	list, err := svc.ListTransactions(context.Background(), 2)
	if err != nil || len(list) != 1 {
		t.Fatalf("list: %v %d", err, len(list))
	}
}
