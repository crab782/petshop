package handlers

import (
	"net/http"

	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/middleware"
	"petshop-go/internal/service"
	"petshop-go/pkg/errors"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	authService *service.AuthService
}

func NewAuthHandler(authService *service.AuthService) *AuthHandler {
	return &AuthHandler{authService: authService}
}

func (h *AuthHandler) UserLogin(c *gin.Context) {
	var req request.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.authService.UserLogin(&req)
	if err != nil {
		if err == errors.ErrUnauthorized {
			response.Unauthorized(c, err, "invalid username or password")
			return
		}
		response.InternalError(c, "login failed")
		return
	}

	response.Success(c, result)
}

func (h *AuthHandler) UserRegister(c *gin.Context) {
	var req request.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.authService.UserRegister(&req)
	if err != nil {
		if err == errors.ErrConflict {
			response.Conflict(c, "username already exists")
			return
		}
		response.InternalError(c, "registration failed")
		return
	}

	response.Created(c, result)
}

func (h *AuthHandler) MerchantLogin(c *gin.Context) {
	var req request.MerchantLoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.authService.MerchantLogin(&req)
	if err != nil {
		if err == errors.ErrUnauthorized {
			response.Unauthorized(c, err, "invalid phone or password")
			return
		}
		response.InternalError(c, "merchant login failed")
		return
	}

	response.Success(c, result)
}

func (h *AuthHandler) MerchantRegister(c *gin.Context) {
	var req request.MerchantRegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.authService.MerchantRegister(&req)
	if err != nil {
		if err == errors.ErrConflict {
			response.Conflict(c, "phone already registered")
			return
		}
		response.InternalError(c, "merchant registration failed")
		return
	}

	response.Created(c, result)
}

func (h *AuthHandler) AdminLogin(c *gin.Context) {
	var req request.AdminLoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.authService.AdminLogin(&req)
	if err != nil {
		if err == errors.ErrUnauthorized {
			response.Unauthorized(c, err, "invalid username or password")
			return
		}
		response.InternalError(c, "admin login failed")
		return
	}

	response.Success(c, result)
}

func (h *AuthHandler) AdminRegister(c *gin.Context) {
	var req request.AdminRegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.authService.AdminRegister(&req)
	if err != nil {
		if err == errors.ErrConflict {
			response.Conflict(c, "username already exists")
			return
		}
		response.InternalError(c, "admin registration failed")
		return
	}

	response.Created(c, result)
}

func (h *AuthHandler) GetUserInfo(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	result, err := h.authService.GetUserInfo(userID)
	if err != nil {
		response.NotFound(c, "user not found")
		return
	}

	response.Success(c, result)
}

func (h *AuthHandler) UpdateUserInfo(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.UpdateUserInfoRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	result, err := h.authService.UpdateUserInfo(userID, &req)
	if err != nil {
		response.InternalError(c, "update user info failed")
		return
	}

	response.Success(c, result)
}

func (h *AuthHandler) SendVerifyCode(c *gin.Context) {
	var req request.SendVerifyCodeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.authService.SendVerifyCode(req.Phone, req.Type)
	if err != nil {
		response.InternalError(c, "failed to send verification code")
		return
	}

	response.Success(c, gin.H{"message": "verification code sent successfully"})
}

func (h *AuthHandler) ResetPassword(c *gin.Context) {
	var req request.ResetPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.authService.ResetPassword(&req)
	if err != nil {
		response.InternalError(c, "failed to reset password")
		return
	}

	response.Success(c, gin.H{"message": "password reset successfully"})
}

func (h *AuthHandler) ChangePassword(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	var req request.ChangePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request parameters")
		return
	}

	err := h.authService.ChangePassword(userID, &req)
	if err != nil {
		if err == errors.ErrUnauthorized {
			response.Unauthorized(c, err, "incorrect old password")
			return
		}
		response.InternalError(c, "failed to change password")
		return
	}

	response.Success(c, gin.H{"message": "password changed successfully"})
}

func (h *AuthHandler) Logout(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
		return
	}

	err := h.authService.Logout(userID)
	if err != nil {
		response.InternalError(c, "logout failed")
		return
	}

	response.Success(c, gin.H{"message": "logged out successfully"})
}

func (h *AuthHandler) RegisterRoutes(router *gin.RouterGroup, jwtManager interface{}) {
	auth := router.Group("/auth")
	{
		auth.POST("/login", h.UserLogin)
		auth.POST("/register", h.UserRegister)
		auth.POST("/merchant/login", h.MerchantLogin)
		auth.POST("/merchant/register", h.MerchantRegister)
		auth.POST("/admin/login", h.AdminLogin)
		auth.POST("/admin/register", h.AdminRegister)

		auth.GET("/userinfo", middleware.JWTAuth(jwtManager.(*middleware.JWTAuth)), h.GetUserInfo)
		auth.PUT("/userinfo", middleware.JWTAuth(jwtManager.(*middleware.JWTAuth)), h.UpdateUserInfo)

		auth.POST("/sendVerifyCode", h.SendVerifyCode)
		auth.POST("/resetPassword", h.ResetPassword)
		auth.PUT("/password", middleware.JWTAuth(jwtManager.(*middleware.JWTAuth)), h.ChangePassword)
		auth.POST("/logout", middleware.JWTAuth(jwtManager.(*middleware.JWTAuth)), h.Logout)
	}
}

func Conflict(c *gin.Context, message string) {
	c.JSON(http.StatusConflict, gin.H{
		"code":    409,
		"message": message,
	})
}
