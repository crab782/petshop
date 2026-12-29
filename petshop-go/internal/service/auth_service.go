package service

import (
	"context"
	"log/slog"
	"math/rand"
	"regexp"
	"strings"
	"sync"
	"time"

	"petshop-go/internal/dto"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/internal/security"
	"petshop-go/pkg/apperr"

	"golang.org/x/crypto/bcrypt"
)

const verifyCodeTTL = 5 * time.Minute

var (
	phonePattern = regexp.MustCompile(`^1[3-9]\d{9}$`)
	emailPattern = regexp.MustCompile(`^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$`)
)

type verifyCodeEntry struct {
	code    string
	expires time.Time
}

type AuthService struct {
	repo        repository.AuthRepository
	jwt         *security.Manager
	logger      *slog.Logger
	now         func() time.Time
	mu          sync.Mutex
	verifyCodes map[string]verifyCodeEntry
}

func NewAuthService(repo repository.AuthRepository, jwtManager *security.Manager, logger *slog.Logger) *AuthService {
	if logger == nil {
		logger = slog.Default()
	}
	return &AuthService{
		repo:        repo,
		jwt:         jwtManager,
		logger:      logger,
		now:         time.Now,
		verifyCodes: make(map[string]verifyCodeEntry),
	}
}

func userToDTO(u *model.User, role string) *dto.UserDTO {
	return &dto.UserDTO{
		ID: u.ID, Username: u.Username, Email: u.Email,
		Phone: u.Phone, Avatar: u.Avatar, Role: role,
	}
}

func merchantUserToDTO(u *model.MerchantUser) *dto.MerchantUserDTO {
	return &dto.MerchantUserDTO{
		ID: u.ID, MerchantID: u.MerchantID, Username: u.Username,
		Phone: u.Phone, Email: u.Email, Avatar: u.Avatar,
		Role: u.Role, Status: u.Status, RealName: u.RealName,
	}
}

func PermissionsByRole(role string) []string {
	switch role {
	case "owner":
		return []string{"merchant.all", "merchant.read", "merchant.write", "merchant.delete",
			"service.manage", "product.manage", "order.manage", "review.manage",
			"stats.view", "employee.manage"}
	case "manager":
		return []string{"merchant.read", "merchant.write",
			"service.manage", "product.manage", "order.manage", "review.manage",
			"stats.view"}
	default:
		return []string{"merchant.read", "service.read", "product.read",
			"order.read", "order.write", "review.read"}
	}
}

func (s *AuthService) Register(ctx context.Context, req dto.RegisterRequest) (*dto.LoginResponse, error) {
	if req.Phone == "" {
		return nil, apperr.BadRequest("Phone number is required")
	}
	if len(req.Password) < 6 {
		return nil, apperr.BadRequest("Password must be at least 6 characters")
	}
	exists, err := s.repo.UserPhoneExistsExcept(ctx, req.Phone, 0)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, apperr.BadRequest("Phone number already registered")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}
	username := req.Username
	if username == "" {
		username = req.Phone
	}
	now := s.now()
	user := &model.User{
		Username: username, Email: req.Email, Password: string(hash),
		Phone: req.Phone, Status: "active", CreatedAt: now, UpdatedAt: now,
	}
	if err := s.repo.CreateUser(ctx, user); err != nil {
		return nil, err
	}

	token, err := s.jwt.Generate(user.Phone, nil)
	if err != nil {
		return nil, err
	}
	return &dto.LoginResponse{Token: token, User: userToDTO(user, "user")}, nil
}

func (s *AuthService) Login(ctx context.Context, req dto.LoginRequest) (*dto.LoginResponse, error) {
	identifier := req.Identifier()
	if identifier == "" {
		return nil, apperr.BadRequest("Phone number is required")
	}
	if req.Password == "" {
		return nil, apperr.BadRequest("Password is required")
	}

	user, err := s.repo.FindUserByPhone(ctx, identifier)
	if err != nil {
		return nil, err
	}
	if user == nil || bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)) != nil {
		return nil, apperr.Unauthorized("Bad credentials")
	}

	token, err := s.jwt.Generate(user.Phone, nil)
	if err != nil {
		return nil, err
	}
	return &dto.LoginResponse{Token: token, User: userToDTO(user, "user")}, nil
}

func (s *AuthService) Logout() map[string]bool {
	return map[string]bool{"success": true}
}

func (s *AuthService) GetCurrentUser(ctx context.Context, subject string) (*dto.UserDTO, error) {
	user, err := s.repo.FindUserByPhone(ctx, subject)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, apperr.Unauthorized("User not found")
	}
	return userToDTO(user, "user"), nil
}

func (s *AuthService) UpdateUserInfo(ctx context.Context, subject string, req dto.UpdateUserInfoRequest) (*dto.UserDTO, error) {
	user, err := s.repo.FindUserByPhone(ctx, subject)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, apperr.BadRequest("User not found")
	}

	if req.Username != "" {
		user.Username = req.Username
	}
	if req.Email != "" {
		user.Email = req.Email
	}
	if req.Phone != "" {
		exists, err := s.repo.UserPhoneExistsExcept(ctx, req.Phone, user.ID)
		if err != nil {
			return nil, err
		}
		if exists {
			return nil, apperr.BadRequest("Phone number already in use")
		}
		user.Phone = req.Phone
	}
	if req.Avatar != nil {
		user.Avatar = *req.Avatar
	}
	user.UpdatedAt = s.now()
	if err := s.repo.UpdateUser(ctx, user); err != nil {
		return nil, err
	}
	return userToDTO(user, "user"), nil
}

// ChangePassword returns a result map like Java's {success, message}.
// A wrong old password is a normal business result (success=false), not an error.
func (s *AuthService) ChangePassword(ctx context.Context, subject string, req dto.ChangePasswordRequest) (map[string]any, error) {
	user, err := s.repo.FindUserByPhone(ctx, subject)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, apperr.Unauthorized("User not found")
	}
	if bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.OldPassword)) != nil {
		return map[string]any{"success": false, "message": "Old password is incorrect"}, nil
	}
	if len(req.NewPassword) < 6 {
		return map[string]any{"success": false, "message": "New password must be at least 6 characters"}, nil
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}
	user.Password = string(hash)
	user.UpdatedAt = s.now()
	if err := s.repo.UpdateUser(ctx, user); err != nil {
		return nil, err
	}
	return map[string]any{"success": true, "message": "Password changed successfully"}, nil
}

func (s *AuthService) SendVerifyCode(ctx context.Context, req dto.SendVerifyCodeRequest) error {
	if req.Email == "" {
		return apperr.BadRequest("Email is required")
	}
	code := generateVerifyCode()
	s.mu.Lock()
	s.verifyCodes[req.Email] = verifyCodeEntry{code: code, expires: s.now().Add(verifyCodeTTL)}
	s.mu.Unlock()
	s.logger.Info("verification code generated", "email", req.Email, "code", code)
	return nil
}

func (s *AuthService) ResetPassword(ctx context.Context, req dto.ResetPasswordRequest) error {
	if req.Email == "" {
		return apperr.BadRequest("Email is required")
	}
	if req.VerifyCode == "" {
		return apperr.BadRequest("Verification code is required")
	}
	if len(req.Password) < 6 {
		return apperr.BadRequest("Password must be at least 6 characters")
	}

	s.mu.Lock()
	entry, ok := s.verifyCodes[req.Email]
	s.mu.Unlock()
	if !ok || entry.code != req.VerifyCode {
		return apperr.BadRequest("Invalid verification code")
	}
	if s.now().After(entry.expires) {
		s.mu.Lock()
		delete(s.verifyCodes, req.Email)
		s.mu.Unlock()
		return apperr.BadRequest("Verification code has expired")
	}

	user, err := s.repo.FindUserByEmail(ctx, req.Email)
	if err != nil {
		return err
	}
	if user == nil {
		return apperr.BadRequest("User not found")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	user.Password = string(hash)
	user.UpdatedAt = s.now()
	if err := s.repo.UpdateUser(ctx, user); err != nil {
		return err
	}
	s.mu.Lock()
	delete(s.verifyCodes, req.Email)
	s.mu.Unlock()
	return nil
}

func containsAt(s string) bool { return strings.Contains(s, "@") }

func generateVerifyCode() string {
	return itoa(100000 + rand.Intn(900000))
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	digits := make([]byte, 0, 6)
	for n > 0 {
		digits = append([]byte{byte('0' + n%10)}, digits...)
		n /= 10
	}
	return string(digits)
}

func (s *AuthService) MerchantLogin(ctx context.Context, req dto.LoginRequest) (*dto.LoginResponse, error) {
	identifier := req.Identifier()
	if identifier == "" {
		return nil, apperr.BadRequest("Phone or email is required")
	}
	if req.Password == "" {
		return nil, apperr.BadRequest("Password is required")
	}

	merchant, err := s.repo.FindMerchantByPhone(ctx, identifier)
	if err != nil {
		return nil, err
	}
	if merchant == nil {
		merchant, err = s.repo.FindMerchantByEmail(ctx, identifier)
		if err != nil {
			return nil, err
		}
	}
	if merchant == nil || bcrypt.CompareHashAndPassword([]byte(merchant.Password), []byte(req.Password)) != nil {
		return nil, apperr.Unauthorized("Bad credentials")
	}
	if merchant.Status != "approved" {
		return nil, apperr.Unauthorized("Merchant account is not approved. Current status: " + merchant.Status)
	}

	token, err := s.jwt.Generate(merchant.Phone, nil)
	if err != nil {
		return nil, err
	}
	return &dto.LoginResponse{
		Token: token,
		User: &dto.UserDTO{
			ID: merchant.ID, Username: merchant.Name, Email: merchant.Email,
			Phone: merchant.Phone, Avatar: merchant.Logo, Role: "merchant",
		},
	}, nil
}

func (s *AuthService) MerchantRegister(ctx context.Context, req dto.MerchantRegisterRequest) (map[string]string, error) {
	if req.Phone == "" {
		return nil, apperr.BadRequest("Phone is required")
	}
	if len(req.Password) < 6 {
		return nil, apperr.BadRequest("Password must be at least 6 characters")
	}
	existing, err := s.repo.FindMerchantByPhone(ctx, req.Phone)
	if err != nil {
		return nil, err
	}
	if existing != nil {
		return nil, apperr.BadRequest("Phone number already registered")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}
	name := req.Name
	if name == "" {
		name = "商家" + req.Phone
	}
	now := s.now()
	merchant := &model.Merchant{
		Name: name, Email: req.Email, Password: string(hash), Phone: req.Phone,
		ContactPerson: req.ContactPerson, Logo: req.Logo, Address: req.Address,
		Status: "pending", CreatedAt: now, UpdatedAt: now,
	}
	if err := s.repo.CreateMerchant(ctx, merchant); err != nil {
		return nil, err
	}
	return map[string]string{"message": "Merchant registration successful. Please wait for admin approval."}, nil
}

func (s *AuthService) AdminLogin(ctx context.Context, req dto.LoginRequest) (*dto.LoginResponse, error) {
	identifier := req.Identifier()
	if identifier == "" {
		return nil, apperr.BadRequest("Username is required")
	}
	if req.Password == "" {
		return nil, apperr.BadRequest("Password is required")
	}

	admin, err := s.repo.FindAdminByUsername(ctx, identifier)
	if err != nil {
		return nil, err
	}
	if admin == nil || bcrypt.CompareHashAndPassword([]byte(admin.Password), []byte(req.Password)) != nil {
		return nil, apperr.Unauthorized("Bad credentials")
	}

	token, err := s.jwt.Generate(admin.Username, nil)
	if err != nil {
		return nil, err
	}
	return &dto.LoginResponse{
		Token: token,
		User:  &dto.UserDTO{ID: admin.ID, Username: admin.Username, Role: "admin"},
	}, nil
}

func (s *AuthService) AdminRegister(ctx context.Context, req dto.AdminRegisterRequest) (map[string]string, error) {
	if len(req.Password) < 6 {
		return nil, apperr.BadRequest("Password must be at least 6 characters")
	}
	username := req.Username
	if username == "" {
		username = req.Phone
	}
	if username == "" {
		return nil, apperr.BadRequest("Username or phone is required")
	}
	existing, err := s.repo.FindAdminByUsername(ctx, username)
	if err != nil {
		return nil, err
	}
	if existing != nil {
		return nil, apperr.BadRequest("Username already exists")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}
	now := s.now()
	admin := &model.Admin{Username: username, Password: string(hash), CreatedAt: now, UpdatedAt: now}
	if err := s.repo.CreateAdmin(ctx, admin); err != nil {
		return nil, err
	}
	return map[string]string{"message": "Admin registration successful"}, nil
}

func (s *AuthService) StaffLogin(ctx context.Context, req dto.MerchantLoginRequest) (*dto.MerchantLoginResponse, error) {
	identifier := req.Identifier()
	if identifier == "" {
		return nil, apperr.BadRequest("手机号不能为空")
	}
	if req.Password == "" {
		return nil, apperr.BadRequest("密码不能为空")
	}

	staff, err := s.repo.FindMerchantUserByPhone(ctx, identifier)
	if err != nil {
		return nil, err
	}
	if staff == nil && containsAt(identifier) {
		// Java also tries email when identifier contains '@'.
		staff, err = s.repo.FindMerchantUserByEmail(ctx, identifier)
		if err != nil {
			return nil, err
		}
	}
	if staff == nil {
		return nil, apperr.Unauthorized("员工账号不存在")
	}
	if staff.Status != "active" {
		return nil, apperr.Unauthorized("账号已被禁用")
	}
	if bcrypt.CompareHashAndPassword([]byte(staff.Password), []byte(req.Password)) != nil {
		return nil, apperr.Unauthorized("密码错误")
	}
	merchant, err := s.repo.FindMerchantByID(ctx, staff.MerchantID)
	if err != nil {
		return nil, err
	}
	if merchant == nil {
		return nil, apperr.Unauthorized("商家不存在")
	}
	if merchant.Status != "approved" {
		return nil, apperr.Unauthorized("商家账号未审核通过")
	}

	permissions := PermissionsByRole(staff.Role)
	subject := staff.Username
	if subject == "" {
		subject = staff.Phone
	}
	token, err := s.jwt.Generate(subject, map[string]any{
		"merchantId":  staff.MerchantID,
		"role":        staff.Role,
		"userType":    "merchant",
		"permissions": permissions,
	})
	if err != nil {
		return nil, err
	}
	return &dto.MerchantLoginResponse{
		Token: token, User: merchantUserToDTO(staff),
		MerchantID: merchant.ID, MerchantName: merchant.Name,
		Role: staff.Role, Permissions: permissions,
	}, nil
}

func (s *AuthService) StaffRegister(ctx context.Context, req dto.EmployeeRegisterRequest) (map[string]any, error) {
	if req.MerchantID == 0 {
		return nil, apperr.BadRequest("商家 ID 不能为空")
	}
	if req.Phone == "" {
		return nil, apperr.BadRequest("手机号不能为空")
	}
	if len(req.Password) < 6 {
		return nil, apperr.BadRequest("密码长度至少 6 位")
	}
	if req.Password != req.ConfirmPassword {
		return nil, apperr.BadRequest("两次输入的密码不一致")
	}
	if !phonePattern.MatchString(req.Phone) {
		return nil, apperr.BadRequest("手机号格式不正确")
	}
	if req.Email == "" {
		return nil, apperr.BadRequest("邮箱不能为空")
	}
	if !emailPattern.MatchString(req.Email) {
		return nil, apperr.BadRequest("邮箱格式不正确")
	}

	existing, err := s.repo.FindMerchantUserByPhone(ctx, req.Phone)
	if err != nil {
		return nil, err
	}
	if existing != nil {
		return nil, apperr.BadRequest("手机号已被使用")
	}
	existing, err = s.repo.FindMerchantUserByEmail(ctx, req.Email)
	if err != nil {
		return nil, err
	}
	if existing != nil {
		return nil, apperr.BadRequest("邮箱已被使用")
	}

	merchant, err := s.repo.FindMerchantByID(ctx, req.MerchantID)
	if err != nil {
		return nil, err
	}
	if merchant == nil {
		return nil, apperr.BadRequest("商家不存在")
	}
	if merchant.Status != "approved" {
		return nil, apperr.BadRequest("商家账号未审核通过")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}
	username := req.Username
	if username == "" {
		username = req.Phone
	}
	role := req.Role
	if role == "" {
		role = "staff"
	}
	now := s.now()
	staff := &model.MerchantUser{
		MerchantID: req.MerchantID, Username: username, Phone: req.Phone,
		Email: req.Email, Password: string(hash), Role: role, Status: "active",
		RealName: req.RealName, Avatar: req.Avatar, CreatedAt: now, UpdatedAt: now,
	}
	if err := s.repo.CreateMerchantUser(ctx, staff); err != nil {
		return nil, err
	}
	return map[string]any{
		"id": staff.ID, "username": staff.Username,
		"phone": staff.Phone, "email": staff.Email, "role": staff.Role,
	}, nil
}

func (s *AuthService) GetMerchantUserInfo(ctx context.Context, subject string) (*dto.MerchantUserDTO, error) {
	staff, err := s.repo.FindMerchantUserByPhone(ctx, subject)
	if err != nil {
		return nil, err
	}
	if staff == nil {
		staff, err = s.repo.FindMerchantUserByUsername(ctx, subject)
		if err != nil {
			return nil, err
		}
	}
	if staff == nil {
		return nil, apperr.Unauthorized("用户不存在")
	}
	return merchantUserToDTO(staff), nil
}

func (s *AuthService) MerchantLogout() map[string]bool {
	return map[string]bool{"success": true}
}
