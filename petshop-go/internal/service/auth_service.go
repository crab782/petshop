package service

import (
	"errors"
	"time"

	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/internal/security"
	"petshop-go/pkg/errors"

	"golang.org/x/crypto/bcrypt"
)

type AuthService struct {
	userRepo     *repository.UserRepository
	merchantRepo *repository.MerchantRepository
	adminRepo    *repository.AdminRepository
	jwtManager   *security.JWTManager
}

func NewAuthService(
	userRepo *repository.UserRepository,
	merchantRepo *repository.MerchantRepository,
	adminRepo *repository.AdminRepository,
	jwtManager *security.JWTManager,
) *AuthService {
	return &AuthService{
		userRepo:     userRepo,
		merchantRepo: merchantRepo,
		adminRepo:    adminRepo,
		jwtManager:   jwtManager,
	}
}

func (s *AuthService) UserLogin(req *request.LoginRequest) (*response.LoginResponse, error) {
	user, err := s.userRepo.GetByUsername(req.Username)
	if err != nil {
		return nil, errors.ErrUnauthorized
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
		return nil, errors.ErrUnauthorized
	}

	token, err := s.jwtManager.GenerateToken(user.ID, user.Username, security.RoleUser, nil)
	if err != nil {
		return nil, err
	}

	refreshToken, err := s.jwtManager.GenerateRefreshToken(user.ID, user.Username, security.RoleUser, nil)
	if err != nil {
		return nil, err
	}

	return &response.LoginResponse{
		Token:        token,
		RefreshToken: refreshToken,
		ExpiresAt:    time.Now().Add(24 * time.Hour).Unix(),
		User: &response.UserInfoResponse{
			ID:        user.ID,
			Username:  user.Username,
			Phone:     user.Phone,
			Email:     user.Email,
			Avatar:    user.Avatar,
			Status:    user.Status,
			Gender:    user.Gender,
			Birthday:  user.Birthday.Format("2006-01-02"),
			CreatedAt: user.CreatedAt,
		},
	}, nil
}

func (s *AuthService) UserRegister(req *request.RegisterRequest) (*response.LoginResponse, error) {
	if s.userRepo.GetByUsername(req.Username) != nil {
		return nil, errors.ErrConflict
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	user := &model.User{
		Username: req.Username,
		Phone:    req.Phone,
		Email:    req.Email,
		Password: string(hashedPassword),
		Status:   1,
	}

	if err := s.userRepo.Create(user); err != nil {
		return nil, err
	}

	token, err := s.jwtManager.GenerateToken(user.ID, user.Username, security.RoleUser, nil)
	if err != nil {
		return nil, err
	}

	refreshToken, err := s.jwtManager.GenerateRefreshToken(user.ID, user.Username, security.RoleUser, nil)
	if err != nil {
		return nil, err
	}

	return &response.LoginResponse{
		Token:        token,
		RefreshToken: refreshToken,
		ExpiresAt:    time.Now().Add(24 * time.Hour).Unix(),
		User: &response.UserInfoResponse{
			ID:        user.ID,
			Username:  user.Username,
			Phone:     user.Phone,
			Email:     user.Email,
			Avatar:    user.Avatar,
			Status:    user.Status,
			Gender:    user.Gender,
			Birthday:  user.Birthday.Format("2006-01-02"),
			CreatedAt: user.CreatedAt,
		},
	}, nil
}

func (s *AuthService) MerchantLogin(req *request.MerchantLoginRequest) (*response.MerchantLoginResponse, error) {
	merchant, err := s.merchantRepo.GetByPhone(req.Phone)
	if err != nil {
		return nil, errors.ErrUnauthorized
	}

	if err := bcrypt.CompareHashAndPassword([]byte(merchant.Password), []byte(req.Password)); err != nil {
		return nil, errors.ErrUnauthorized
	}

	token, err := s.jwtManager.GenerateToken(merchant.ID, merchant.Name, security.RoleMerchant, &merchant.ID)
	if err != nil {
		return nil, err
	}

	refreshToken, err := s.jwtManager.GenerateRefreshToken(merchant.ID, merchant.Name, security.RoleMerchant, &merchant.ID)
	if err != nil {
		return nil, err
	}

	return &response.MerchantLoginResponse{
		Token:        token,
		RefreshToken: refreshToken,
		ExpiresAt:    time.Now().Add(24 * time.Hour).Unix(),
		Merchant:     merchant,
	}, nil
}

func (s *AuthService) MerchantRegister(req *request.MerchantRegisterRequest) (*response.MerchantLoginResponse, error) {
	if s.merchantRepo.GetByPhone(req.Phone) != nil {
		return nil, errors.ErrConflict
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	merchant := &model.Merchant{
		Name:          req.Name,
		ContactPerson: req.ContactPerson,
		Phone:         req.Phone,
		Email:         req.Email,
		Password:      string(hashedPassword),
		Address:       req.Address,
		Description:   req.Description,
		Status:        1,
	}

	if err := s.merchantRepo.Create(merchant); err != nil {
		return nil, err
	}

	token, err := s.jwtManager.GenerateToken(merchant.ID, merchant.Name, security.RoleMerchant, &merchant.ID)
	if err != nil {
		return nil, err
	}

	refreshToken, err := s.jwtManager.GenerateRefreshToken(merchant.ID, merchant.Name, security.RoleMerchant, &merchant.ID)
	if err != nil {
		return nil, err
	}

	return &response.MerchantLoginResponse{
		Token:        token,
		RefreshToken: refreshToken,
		ExpiresAt:    time.Now().Add(24 * time.Hour).Unix(),
		Merchant:     merchant,
	}, nil
}

func (s *AuthService) AdminLogin(req *request.AdminLoginRequest) (*response.AdminLoginResponse, error) {
	admin, err := s.adminRepo.GetByUsername(req.Username)
	if err != nil {
		return nil, errors.ErrUnauthorized
	}

	if err := bcrypt.CompareHashAndPassword([]byte(admin.Password), []byte(req.Password)); err != nil {
		return nil, errors.ErrUnauthorized
	}

	token, err := s.jwtManager.GenerateToken(admin.ID, admin.Username, security.RoleAdmin, nil)
	if err != nil {
		return nil, err
	}

	refreshToken, err := s.jwtManager.GenerateRefreshToken(admin.ID, admin.Username, security.RoleAdmin, nil)
	if err != nil {
		return nil, err
	}

	return &response.AdminLoginResponse{
		Token:        token,
		RefreshToken: refreshToken,
		ExpiresAt:    time.Now().Add(24 * time.Hour).Unix(),
		Admin:        admin,
	}, nil
}

func (s *AuthService) AdminRegister(req *request.AdminRegisterRequest) (*response.AdminLoginResponse, error) {
	if s.adminRepo.GetByUsername(req.Username) != nil {
		return nil, errors.ErrConflict
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	admin := &model.Admin{
		Username: req.Username,
		Email:    req.Email,
		Password: string(hashedPassword),
	}

	if err := s.adminRepo.Create(admin); err != nil {
		return nil, err
	}

	token, err := s.jwtManager.GenerateToken(admin.ID, admin.Username, security.RoleAdmin, nil)
	if err != nil {
		return nil, err
	}

	refreshToken, err := s.jwtManager.GenerateRefreshToken(admin.ID, admin.Username, security.RoleAdmin, nil)
	if err != nil {
		return nil, err
	}

	return &response.AdminLoginResponse{
		Token:        token,
		RefreshToken: refreshToken,
		ExpiresAt:    time.Now().Add(24 * time.Hour).Unix(),
		Admin:        admin,
	}, nil
}

func (s *AuthService) GetUserInfo(userID uint) (*response.UserInfoResponse, error) {
	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	return &response.UserInfoResponse{
		ID:        user.ID,
		Username:  user.Username,
		Phone:     user.Phone,
		Email:     user.Email,
		Avatar:    user.Avatar,
		Status:    user.Status,
		Gender:    user.Gender,
		Birthday:  user.Birthday.Format("2006-01-02"),
		CreatedAt: user.CreatedAt,
	}, nil
}

func (s *AuthService) UpdateUserInfo(userID uint, req *request.UpdateUserInfoRequest) (*response.UserInfoResponse, error) {
	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return nil, errors.ErrNotFound
	}

	if req.Username != "" {
		user.Username = req.Username
	}
	if req.Phone != "" {
		user.Phone = req.Phone
	}
	if req.Email != "" {
		user.Email = req.Email
	}
	if req.Avatar != "" {
		user.Avatar = req.Avatar
	}
	if req.Gender != 0 {
		user.Gender = req.Gender
	}
	if req.Birthday != "" {
		if parsedTime, err := time.Parse("2006-01-02", req.Birthday); err == nil {
			user.Birthday = parsedTime
		}
	}

	if err := s.userRepo.Update(user); err != nil {
		return nil, err
	}

	return &response.UserInfoResponse{
		ID:        user.ID,
		Username:  user.Username,
		Phone:     user.Phone,
		Email:     user.Email,
		Avatar:    user.Avatar,
		Status:    user.Status,
		Gender:    user.Gender,
		Birthday:  user.Birthday.Format("2006-01-02"),
		CreatedAt: user.CreatedAt,
	}, nil
}

func (s *AuthService) SendVerifyCode(phone string, verifyType int) error {
	return nil
}

func (s *AuthService) ResetPassword(req *request.ResetPasswordRequest) error {
	return nil
}

func (s *AuthService) ChangePassword(userID uint, req *request.ChangePasswordRequest) error {
	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return errors.ErrNotFound
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.OldPassword)); err != nil {
		return errors.ErrUnauthorized
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	user.Password = string(hashedPassword)
	return s.userRepo.Update(user)
}

func (s *AuthService) Logout(userID uint) error {
	return nil
}
