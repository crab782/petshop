package dto

type UserDTO struct {
	ID       uint   `json:"id"`
	Username string `json:"username"`
	Email    string `json:"email"`
	Phone    string `json:"phone"`
	Avatar   string `json:"avatar"`
	Role     string `json:"role"`
}

type LoginResponse struct {
	Token string   `json:"token"`
	User  *UserDTO `json:"user"`
}

type MerchantUserDTO struct {
	ID         uint   `json:"id"`
	MerchantID uint   `json:"merchantId"`
	Username   string `json:"username"`
	Phone      string `json:"phone"`
	Email      string `json:"email"`
	Avatar     string `json:"avatar"`
	Role       string `json:"role"`
	Status     string `json:"status"`
	RealName   string `json:"realName"`
}

type MerchantLoginResponse struct {
	Token        string           `json:"token"`
	User         *MerchantUserDTO `json:"user"`
	MerchantID   uint             `json:"merchantId"`
	MerchantName string           `json:"merchantName"`
	Role         string           `json:"role"`
	Permissions  []string         `json:"permissions"`
}

// LoginRequest mirrors Java dto.LoginRequest: username/phone/loginIdentifier + password.
type LoginRequest struct {
	Username        string `json:"username"`
	Phone           string `json:"phone"`
	Password        string `json:"password"`
	Role            string `json:"role"`
	LoginIdentifier string `json:"loginIdentifier"`
}

// Identifier follows Java getLoginIdentifier(): phone if present, else username.
func (r *LoginRequest) Identifier() string {
	if r.Phone != "" {
		return r.Phone
	}
	if r.Username != "" {
		return r.Username
	}
	return r.LoginIdentifier
}

type RegisterRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
	Email    string `json:"email"`
	Phone    string `json:"phone"`
}

type UpdateUserInfoRequest struct {
	Username string  `json:"username"`
	Email    string  `json:"email"`
	Phone    string  `json:"phone"`
	Avatar   *string `json:"avatar"`
}

type ChangePasswordRequest struct {
	OldPassword string `json:"oldPassword"`
	NewPassword string `json:"newPassword"`
}

type SendVerifyCodeRequest struct {
	Email string `json:"email"`
}

type ResetPasswordRequest struct {
	Email      string `json:"email"`
	VerifyCode string `json:"verifyCode"`
	Password   string `json:"password"`
}

type MerchantRegisterRequest struct {
	Username      string `json:"username"`
	Password      string `json:"password"`
	Email         string `json:"email"`
	Phone         string `json:"phone"`
	ContactPerson string `json:"contact_person"`
	Name          string `json:"name"`
	Logo          string `json:"logo"`
	Address       string `json:"address"`
}

type AdminRegisterRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
	Email    string `json:"email"`
	Phone    string `json:"phone"`
}

type MerchantLoginRequest struct {
	LoginIdentifier string `json:"loginIdentifier"`
	Username        string `json:"username"`
	Phone           string `json:"phone"`
	Password        string `json:"password"`
}

func (r *MerchantLoginRequest) Identifier() string {
	if r.LoginIdentifier != "" {
		return r.LoginIdentifier
	}
	if r.Phone != "" {
		return r.Phone
	}
	return r.Username
}

type EmployeeRegisterRequest struct {
	MerchantID      uint   `json:"merchantId"`
	Username        string `json:"username"`
	Phone           string `json:"phone"`
	Email           string `json:"email"`
	Password        string `json:"password"`
	ConfirmPassword string `json:"confirmPassword"`
	Role            string `json:"role"`
	RealName        string `json:"realName"`
	Avatar          string `json:"avatar"`
}
