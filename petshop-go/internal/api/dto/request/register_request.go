package request

type RegisterRequest struct {
	Username string `json:"username" binding:"required,min=3,max=50"`
	Phone    string `json:"phone" binding:"omitempty,e164"`
	Email    string `json:"email" binding:"omitempty,email"`
	Password string `json:"password" binding:"required,min=6,max=100"`
	Captcha  string `json:"captcha" binding:"omitempty,max=10"`
}

type MerchantRegisterRequest struct {
	Name          string `json:"name" binding:"required,min=2,max=100"`
	ContactPerson string `json:"contact_person" binding:"omitempty,max=50"`
	Phone         string `json:"phone" binding:"required"`
	Email         string `json:"email" binding:"omitempty,email"`
	Password      string `json:"password" binding:"required,min=6,max=100"`
	Address       string `json:"address" binding:"omitempty,max=500"`
	Description   string `json:"description" binding:"omitempty"`
	Captcha       string `json:"captcha" binding:"omitempty,max=10"`
}

type AdminRegisterRequest struct {
	Username string `json:"username" binding:"required,min=3,max=50"`
	Email    string `json:"email" binding:"omitempty,email"`
	Password string `json:"password" binding:"required,min=6,max=100"`
}

type SendVerifyCodeRequest struct {
	Phone string `json:"phone" binding:"required"`
	Type  int    `json:"type" binding:"omitempty,min=1,max=3"`
}

type ResetPasswordRequest struct {
	Phone        string `json:"phone" binding:"required"`
	VerifyCode   string `json:"verify_code" binding:"required,min=4,max=10"`
	NewPassword  string `json:"new_password" binding:"required,min=6,max=100"`
}

type ChangePasswordRequest struct {
	OldPassword string `json:"old_password" binding:"required,min=6,max=100"`
	NewPassword string `json:"new_password" binding:"required,min=6,max=100"`
}

type UpdateUserInfoRequest struct {
	Username string `json:"username" binding:"omitempty,min=3,max=50"`
	Phone    string `json:"phone" binding:"omitempty,e164"`
	Email    string `json:"email" binding:"omitempty,email"`
	Avatar   string `json:"avatar" binding:"omitempty,max=500"`
	Gender   int    `json:"gender" binding:"omitempty,min=0,max=2"`
	Birthday string `json:"birthday" binding:"omitempty"`
}
