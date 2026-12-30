// Package memrepo provides an in-memory AuthRepository for tests.
package memrepo

import (
	"context"
	"sync"

	"petshop-go/internal/model"
)

type Repo struct {
	mu             sync.Mutex
	users          []*model.User
	merchants      []*model.Merchant
	admins         []*model.Admin
	merchantUsers  []*model.MerchantUser
	nextUserID     uint
	nextMerchantID uint
	nextAdminID    uint
	nextStaffID    uint
}

func New() *Repo { return &Repo{} }

func (r *Repo) FindUserByPhone(_ context.Context, phone string) (*model.User, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, u := range r.users {
		if u.Phone == phone {
			cp := *u
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) FindUserByEmail(_ context.Context, email string) (*model.User, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, u := range r.users {
		if u.Email == email {
			cp := *u
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) FindUserByWechatOpenID(_ context.Context, openID string) (*model.User, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, u := range r.users {
		if u.WechatOpenID == openID {
			cp := *u
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) FindUserByID(_ context.Context, id uint) (*model.User, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, u := range r.users {
		if u.ID == id {
			cp := *u
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) UserPhoneExistsExcept(_ context.Context, phone string, exceptID uint) (bool, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, u := range r.users {
		if u.Phone == phone && u.ID != exceptID {
			return true, nil
		}
	}
	return false, nil
}

func (r *Repo) CreateUser(_ context.Context, user *model.User) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.nextUserID++
	user.ID = r.nextUserID
	cp := *user
	r.users = append(r.users, &cp)
	return nil
}

func (r *Repo) UpdateUser(_ context.Context, user *model.User) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	for i, u := range r.users {
		if u.ID == user.ID {
			cp := *user
			r.users[i] = &cp
			return nil
		}
	}
	return nil
}

func (r *Repo) FindMerchantByPhone(_ context.Context, phone string) (*model.Merchant, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, m := range r.merchants {
		if m.Phone == phone {
			cp := *m
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) FindMerchantByEmail(_ context.Context, email string) (*model.Merchant, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, m := range r.merchants {
		if m.Email == email {
			cp := *m
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) FindMerchantByID(_ context.Context, id uint) (*model.Merchant, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, m := range r.merchants {
		if m.ID == id {
			cp := *m
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) CreateMerchant(_ context.Context, merchant *model.Merchant) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.nextMerchantID++
	merchant.ID = r.nextMerchantID
	cp := *merchant
	r.merchants = append(r.merchants, &cp)
	return nil
}

func (r *Repo) FindAdminByUsername(_ context.Context, username string) (*model.Admin, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, a := range r.admins {
		if a.Username == username {
			cp := *a
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) FindAdminByID(_ context.Context, id uint) (*model.Admin, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, a := range r.admins {
		if a.ID == id {
			cp := *a
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) CreateAdmin(_ context.Context, admin *model.Admin) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.nextAdminID++
	admin.ID = r.nextAdminID
	cp := *admin
	r.admins = append(r.admins, &cp)
	return nil
}

func (r *Repo) FindMerchantUserByPhone(_ context.Context, phone string) (*model.MerchantUser, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, u := range r.merchantUsers {
		if u.Phone == phone {
			cp := *u
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) FindMerchantUserByEmail(_ context.Context, email string) (*model.MerchantUser, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, u := range r.merchantUsers {
		if u.Email == email {
			cp := *u
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) FindMerchantUserByUsername(_ context.Context, username string) (*model.MerchantUser, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	for _, u := range r.merchantUsers {
		if u.Username == username {
			cp := *u
			return &cp, nil
		}
	}
	return nil, nil
}

func (r *Repo) CreateMerchantUser(_ context.Context, user *model.MerchantUser) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.nextStaffID++
	user.ID = r.nextStaffID
	cp := *user
	r.merchantUsers = append(r.merchantUsers, &cp)
	return nil
}
