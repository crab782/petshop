package service

import (
	"context"
	"errors"
	"testing"
	"time"

	"petshop-go/internal/dto"
	"petshop-go/internal/repository/memrepo"
	"petshop-go/internal/security"
	"petshop-go/pkg/apperr"
)

func newSvc(t *testing.T) (*AuthService, *memrepo.Repo) {
	t.Helper()
	repo := memrepo.New()
	jwtMgr := security.NewManager("test-secret-key-for-jwt-token-generation-and-validation-256bits", time.Hour)
	return NewAuthService(repo, jwtMgr, nil), repo
}

func TestRegisterValidation(t *testing.T) {
	svc, _ := newSvc(t)
	ctx := context.Background()

	_, err := svc.Register(ctx, dto.RegisterRequest{Password: "123456"})
	var appErr *apperr.Error
	if !errors.As(err, &appErr) || appErr.HTTPStatus != 400 || appErr.Message != "Phone number is required" {
		t.Fatalf("missing phone: %v", err)
	}

	_, err = svc.Register(ctx, dto.RegisterRequest{Phone: "13700000001", Password: "123"})
	if !errors.As(err, &appErr) || appErr.Message != "Password must be at least 6 characters" {
		t.Fatalf("short password: %v", err)
	}

	if _, err := svc.Register(ctx, dto.RegisterRequest{Phone: "13700000001", Password: "123456"}); err != nil {
		t.Fatalf("register: %v", err)
	}
	_, err = svc.Register(ctx, dto.RegisterRequest{Phone: "13700000001", Password: "123456"})
	if !errors.As(err, &appErr) || appErr.Message != "Phone number already registered" {
		t.Fatalf("duplicate phone: %v", err)
	}
}

func TestResetPasswordWithStoredCode(t *testing.T) {
	svc, _ := newSvc(t)
	ctx := context.Background()
	if _, err := svc.Register(ctx, dto.RegisterRequest{Phone: "13700000002", Password: "123456", Email: "r@t.com"}); err != nil {
		t.Fatal(err)
	}

	// Seed a known code and expiry via the internal store (same package test).
	svc.mu.Lock()
	svc.verifyCodes["r@t.com"] = verifyCodeEntry{code: "123456", expires: svc.now().Add(time.Minute)}
	svc.mu.Unlock()

	err := svc.ResetPassword(ctx, dto.ResetPasswordRequest{Email: "r@t.com", VerifyCode: "123456", Password: "654321"})
	if err != nil {
		t.Fatalf("reset: %v", err)
	}
	// Old password no longer works, new password works.
	_, err = svc.Login(ctx, dto.LoginRequest{Phone: "13700000002", Password: "123456"})
	var appErr *apperr.Error
	if !errors.As(err, &appErr) || appErr.Message != "Bad credentials" {
		t.Fatalf("old password should fail: %v", err)
	}
	if _, err := svc.Login(ctx, dto.LoginRequest{Phone: "13700000002", Password: "654321"}); err != nil {
		t.Fatalf("new password login: %v", err)
	}
}

func TestChangePasswordWrongOld(t *testing.T) {
	svc, _ := newSvc(t)
	ctx := context.Background()
	if _, err := svc.Register(ctx, dto.RegisterRequest{Phone: "13700000003", Password: "123456"}); err != nil {
		t.Fatal(err)
	}
	res, err := svc.ChangePassword(ctx, "13700000003", dto.ChangePasswordRequest{OldPassword: "wrong", NewPassword: "654321"})
	if err != nil {
		t.Fatal(err)
	}
	if ok, _ := res["success"].(bool); ok {
		t.Fatalf("expected success=false, got %v", res)
	}
	if res["message"] != "Old password is incorrect" {
		t.Fatalf("unexpected message: %v", res["message"])
	}
}

func TestUpdateUserInfoPhoneConflict(t *testing.T) {
	svc, _ := newSvc(t)
	ctx := context.Background()
	_, _ = svc.Register(ctx, dto.RegisterRequest{Phone: "13700000004", Password: "123456"})
	_, _ = svc.Register(ctx, dto.RegisterRequest{Phone: "13700000005", Password: "123456"})

	_, err := svc.UpdateUserInfo(ctx, "13700000004", dto.UpdateUserInfoRequest{Phone: "13700000005"})
	var appErr *apperr.Error
	if !errors.As(err, &appErr) || appErr.Message != "Phone number already in use" {
		t.Fatalf("expected conflict: %v", err)
	}
}
