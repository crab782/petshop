package middleware

import (
	"petshop-go/internal/security"
	"petshop-go/pkg/errors"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

func RequireRole(roles ...security.Role) gin.HandlerFunc {
	return func(c *gin.Context) {
		userCtx, exists := GetUserContext(c)
		if !exists {
			response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
			c.Abort()
			return
		}

		for _, role := range roles {
			if userCtx.Role == role {
				c.Next()
				return
			}
		}

		response.Forbidden(c, "insufficient permissions")
		c.Abort()
	}
}

func RequireUser() gin.HandlerFunc {
	return RequireRole(security.RoleUser)
}

func RequireMerchant() gin.HandlerFunc {
	return RequireRole(security.RoleMerchant)
}

func RequireAdmin() gin.HandlerFunc {
	return RequireRole(security.RoleAdmin)
}

func RequireUserOrAdmin() gin.HandlerFunc {
	return RequireRole(security.RoleUser, security.RoleAdmin)
}

func RequireMerchantOrAdmin() gin.HandlerFunc {
	return RequireRole(security.RoleMerchant, security.RoleAdmin)
}

type MerchantStatusChecker func(merchantID uint) (bool, error)

func RequireMerchantStatus(merchantStatusChecker MerchantStatusChecker) gin.HandlerFunc {
	return func(c *gin.Context) {
		userCtx, exists := GetUserContext(c)
		if !exists {
			response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
			c.Abort()
			return
		}

		if userCtx.Role != security.RoleMerchant {
			response.Forbidden(c, "merchant role required")
			c.Abort()
			return
		}

		if userCtx.MerchantID == nil {
			response.Forbidden(c, "merchant not associated")
			c.Abort()
			return
		}

		verified, err := merchantStatusChecker(*userCtx.MerchantID)
		if err != nil {
			response.InternalError(c, "failed to verify merchant status")
			c.Abort()
			return
		}

		if !verified {
			response.Forbidden(c, "merchant not verified or suspended")
			c.Abort()
			return
		}

		c.Next()
	}
}

func RequireSameUserOrAdmin(userIDParam string) gin.HandlerFunc {
	return func(c *gin.Context) {
		userCtx, exists := GetUserContext(c)
		if !exists {
			response.Unauthorized(c, errors.ErrUnauthorized, "user not authenticated")
			c.Abort()
			return
		}

		if userCtx.Role == security.RoleAdmin {
			c.Next()
			return
		}

		requestedUserID := c.Param(userIDParam)
		if requestedUserID == "" {
			response.BadRequest(c, errors.ErrBadRequest, "user id required")
			c.Abort()
			return
		}

		c.Next()
	}
}
