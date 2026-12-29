package handler

import (
	"errors"
	"io"

	"petshop-go/internal/api/middleware"
	"petshop-go/internal/dto"
	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	svc *service.AuthService
}

func NewAuthHandler(svc *service.AuthService) *AuthHandler {
	return &AuthHandler{svc: svc}
}

func bindJSON(c *gin.Context, dst any) bool {
	if err := c.ShouldBindJSON(dst); err != nil && !errors.Is(err, io.EOF) {
		response.Error(c, 400, 400, "Invalid request body")
		return false
	}
	return true
}

func currentSubject(c *gin.Context) (string, bool) {
	id, ok := middleware.GetIdentity(c)
	if !ok {
		response.Error(c, 401, 401, "Unauthorized")
		return "", false
	}
	return id.Subject, true
}

// POST /api/auth/login
func (h *AuthHandler) Login(c *gin.Context) {
	var req dto.LoginRequest
	if !bindJSON(c, &req) {
		return
	}
	resp, err := h.svc.Login(c.Request.Context(), req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Success(c, "Login successful", resp)
}

// POST /api/auth/register
func (h *AuthHandler) Register(c *gin.Context) {
	var req dto.RegisterRequest
	if !bindJSON(c, &req) {
		return
	}
	if req.Phone == "" {
		response.Error(c, 400, 400, "Phone number is required")
		return
	}
	if len(req.Password) < 6 {
		response.Error(c, 400, 400, "Password must be at least 6 characters")
		return
	}
	resp, err := h.svc.Register(c.Request.Context(), req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Created(c, "Registration successful", resp)
}

// POST /api/auth/logout
func (h *AuthHandler) Logout(c *gin.Context) {
	response.Success(c, "Logout successful", h.svc.Logout())
}

// GET /api/auth/userinfo
func (h *AuthHandler) GetUserInfo(c *gin.Context) {
	subject, ok := currentSubject(c)
	if !ok {
		return
	}
	user, err := h.svc.GetCurrentUser(c.Request.Context(), subject)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Success(c, "success", user)
}

// PUT /api/auth/userinfo
func (h *AuthHandler) UpdateUserInfo(c *gin.Context) {
	subject, ok := currentSubject(c)
	if !ok {
		return
	}
	var req dto.UpdateUserInfoRequest
	if !bindJSON(c, &req) {
		return
	}
	user, err := h.svc.UpdateUserInfo(c.Request.Context(), subject, req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Success(c, "User info updated successfully", user)
}

// PUT /api/auth/password
func (h *AuthHandler) ChangePassword(c *gin.Context) {
	subject, ok := currentSubject(c)
	if !ok {
		return
	}
	var req dto.ChangePasswordRequest
	if !bindJSON(c, &req) {
		return
	}
	if req.OldPassword == "" {
		response.Error(c, 400, 400, "Old password is required")
		return
	}
	if len(req.NewPassword) < 6 {
		response.Error(c, 400, 400, "New password must be at least 6 characters")
		return
	}
	result, err := h.svc.ChangePassword(c.Request.Context(), subject, req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	if ok, _ := result["success"].(bool); ok {
		response.Success(c, "Password changed successfully", result)
		return
	}
	msg, _ := result["message"].(string)
	response.Error(c, 400, 400, msg)
}

// POST /api/auth/sendVerifyCode
func (h *AuthHandler) SendVerifyCode(c *gin.Context) {
	var req dto.SendVerifyCodeRequest
	if !bindJSON(c, &req) {
		return
	}
	if req.Email == "" {
		response.Error(c, 400, 400, "Email is required")
		return
	}
	if err := h.svc.SendVerifyCode(c.Request.Context(), req); err != nil {
		response.FromError(c, err)
		return
	}
	response.Success(c, "Verification code sent successfully", map[string]bool{"success": true})
}

// POST /api/auth/resetPassword
func (h *AuthHandler) ResetPassword(c *gin.Context) {
	var req dto.ResetPasswordRequest
	if !bindJSON(c, &req) {
		return
	}
	if req.Email == "" {
		response.Error(c, 400, 400, "Email is required")
		return
	}
	if req.VerifyCode == "" {
		response.Error(c, 400, 400, "Verification code is required")
		return
	}
	if len(req.Password) < 6 {
		response.Error(c, 400, 400, "Password must be at least 6 characters")
		return
	}
	if err := h.svc.ResetPassword(c.Request.Context(), req); err != nil {
		response.FromError(c, err)
		return
	}
	response.Success(c, "Password reset successfully", map[string]bool{"success": true})
}

// POST /api/auth/merchant/login
func (h *AuthHandler) MerchantLogin(c *gin.Context) {
	var req dto.LoginRequest
	if !bindJSON(c, &req) {
		return
	}
	if req.Identifier() == "" {
		response.Error(c, 400, 400, "Phone or email is required")
		return
	}
	if req.Password == "" {
		response.Error(c, 400, 400, "Password is required")
		return
	}
	resp, err := h.svc.MerchantLogin(c.Request.Context(), req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Success(c, "Merchant login successful", resp)
}

// POST /api/auth/merchant/register
func (h *AuthHandler) MerchantRegister(c *gin.Context) {
	var req dto.MerchantRegisterRequest
	if !bindJSON(c, &req) {
		return
	}
	if req.Phone == "" {
		response.Error(c, 400, 400, "Phone is required")
		return
	}
	if len(req.Password) < 6 {
		response.Error(c, 400, 400, "Password must be at least 6 characters")
		return
	}
	data, err := h.svc.MerchantRegister(c.Request.Context(), req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Created(c, "Merchant registration successful", data)
}

// POST /api/auth/admin/login
func (h *AuthHandler) AdminLogin(c *gin.Context) {
	var req dto.LoginRequest
	if !bindJSON(c, &req) {
		return
	}
	if req.Identifier() == "" {
		response.Error(c, 400, 400, "Username is required")
		return
	}
	if req.Password == "" {
		response.Error(c, 400, 400, "Password is required")
		return
	}
	resp, err := h.svc.AdminLogin(c.Request.Context(), req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Success(c, "Admin login successful", resp)
}

// POST /api/auth/admin/register
func (h *AuthHandler) AdminRegister(c *gin.Context) {
	var req dto.AdminRegisterRequest
	if !bindJSON(c, &req) {
		return
	}
	if len(req.Password) < 6 {
		response.Error(c, 400, 400, "Password must be at least 6 characters")
		return
	}
	data, err := h.svc.AdminRegister(c.Request.Context(), req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Created(c, "Admin registration successful", data)
}

// POST /api/auth/merchant/staff/login
func (h *AuthHandler) StaffLogin(c *gin.Context) {
	var req dto.MerchantLoginRequest
	if !bindJSON(c, &req) {
		return
	}
	if req.Identifier() == "" {
		response.Error(c, 400, 400, "手机号不能为空")
		return
	}
	if req.Password == "" {
		response.Error(c, 400, 400, "密码不能为空")
		return
	}
	resp, err := h.svc.StaffLogin(c.Request.Context(), req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Success(c, "登录成功", resp)
}

// POST /api/auth/merchant/staff/register
func (h *AuthHandler) StaffRegister(c *gin.Context) {
	var req dto.EmployeeRegisterRequest
	if !bindJSON(c, &req) {
		return
	}
	if req.MerchantID == 0 {
		response.Error(c, 400, 400, "商家 ID 不能为空")
		return
	}
	if req.Phone == "" {
		response.Error(c, 400, 400, "手机号不能为空")
		return
	}
	if len(req.Password) < 6 {
		response.Error(c, 400, 400, "密码长度至少 6 位")
		return
	}
	if req.Password != req.ConfirmPassword {
		response.Error(c, 400, 400, "两次输入的密码不一致")
		return
	}
	data, err := h.svc.StaffRegister(c.Request.Context(), req)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Created(c, "员工账号注册成功", data)
}

// GET /api/auth/merchant/userinfo
func (h *AuthHandler) MerchantUserInfo(c *gin.Context) {
	subject, ok := currentSubject(c)
	if !ok {
		return
	}
	user, err := h.svc.GetMerchantUserInfo(c.Request.Context(), subject)
	if err != nil {
		response.FromError(c, err)
		return
	}
	response.Success(c, "success", user)
}

// POST /api/auth/merchant/logout
func (h *AuthHandler) MerchantLogout(c *gin.Context) {
	response.Success(c, "退出登录成功", h.svc.MerchantLogout())
}

// ---- Mobile auth (security module) ----

func (h *AuthHandler) MobileLogin(c *gin.Context) {
	var body map[string]string
	if !bindJSON(c, &body) {
		return
	}
	if body == nil {
		body = map[string]string{}
	}
	resp, err := h.svc.MobileLogin(c.Request.Context(), body["loginType"], body["phone"], body["code"], body["username"], body["password"])
	if err != nil {
		msg := err.Error()
		if msg == "" {
			msg = "登录失败"
		}
		// Java returns 401 for login failure
		response.Error(c, 401, 401, msg)
		return
	}
	response.Success(c, "登录成功", resp)
}

func (h *AuthHandler) MobileWechatLogin(c *gin.Context) {
	var body map[string]string
	if !bindJSON(c, &body) {
		return
	}
	if body == nil {
		body = map[string]string{}
	}
	code := body["code"]
	resp, err := h.svc.MobileWechatLogin(c.Request.Context(), code)
	if err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	response.Success(c, "登录成功", resp)
}

func (h *AuthHandler) MobileSendCode(c *gin.Context) {
	var body map[string]string
	if !bindJSON(c, &body) {
		return
	}
	if body == nil {
		body = map[string]string{}
	}
	phone := body["phone"]
	if phone == "" {
		response.Error(c, 400, 400, "手机号不能为空")
		return
	}
	if err := h.svc.SendSMSCode(phone); err != nil {
		response.Error(c, 500, 500, "发送验证码失败: "+err.Error())
		return
	}
	response.Success(c, "验证码已发送", nil)
}

func (h *AuthHandler) MobileBindPhone(c *gin.Context) {
	subject, ok := currentSubject(c)
	if !ok {
		return
	}
	var body map[string]string
	if !bindJSON(c, &body) {
		return
	}
	if body == nil {
		body = map[string]string{}
	}
	phone := body["phone"]
	code := body["code"]
	if phone == "" {
		response.Error(c, 400, 400, "手机号不能为空")
		return
	}
	if code == "" {
		response.Error(c, 400, 400, "验证码不能为空")
		return
	}
	if err := h.svc.BindPhone(c.Request.Context(), subject, phone, code); err != nil {
		// Java returns 500 for bind-phone failures
		response.Error(c, 500, 500, "绑定手机号失败: "+err.Error())
		return
	}
	response.Success(c, "绑定成功", nil)
}

func (h *AuthHandler) MobileRefresh(c *gin.Context) {
	var body map[string]string
	if !bindJSON(c, &body) {
		return
	}
	if body == nil {
		body = map[string]string{}
	}
	rt := body["refreshToken"]
	result, err := h.svc.RefreshTokenString(rt)
	if err != nil {
		response.Error(c, 401, 401, "刷新令牌失败: "+err.Error())
		return
	}
	response.Success(c, "刷新成功", result)
}

func (h *AuthHandler) MobileLogout(c *gin.Context) {
	response.Success(c, "退出成功", h.svc.MobileLogout())
}

func (h *AuthHandler) MobileGetUserInfo(c *gin.Context) {
	subject, ok := currentSubject(c)
	if !ok {
		return
	}
	user, err := h.svc.GetCurrentUser(c.Request.Context(), subject)
	if err != nil {
		response.Error(c, 500, 500, "获取用户信息失败: "+err.Error())
		return
	}
	response.Success(c, "获取成功", user)
}

func (h *AuthHandler) MobileUpdateUserInfo(c *gin.Context) {
	subject, ok := currentSubject(c)
	if !ok {
		return
	}
	var req dto.UpdateUserInfoRequest
	if !bindJSON(c, &req) {
		return
	}
	user, err := h.svc.UpdateUserInfo(c.Request.Context(), subject, req)
	if err != nil {
		response.Error(c, 500, 500, "更新用户信息失败: "+err.Error())
		return
	}
	response.Success(c, "更新成功", user)
}

// ---- Legacy view endpoints (security module) returning 500 ----

func (h *AuthHandler) LegacyRegisterUser(c *gin.Context) {
	response.Error(c, 500, 500, "Internal Server Error")
}

func (h *AuthHandler) LegacyRegisterMerchant(c *gin.Context) {
	response.Error(c, 500, 500, "Internal Server Error")
}

func (h *AuthHandler) LegacyLogin(c *gin.Context) {
	response.Error(c, 500, 500, "Internal Server Error")
}

func (h *AuthHandler) LegacyLogout(c *gin.Context) {
	response.Error(c, 500, 500, "Internal Server Error")
}
