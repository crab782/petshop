package middleware

import (
	"strings"

	"petshop-go/internal/security"
	"petshop-go/pkg/errors"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

const (
	AuthorizationHeader = "Authorization"
	BearerPrefix        = "Bearer "
	UserContextKey      = "user"
)

type UserContext struct {
	UserID     uint
	Username   string
	Role       security.Role
	MerchantID *uint
}

func JWTAuth(jwtManager *security.JWTManager) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader(AuthorizationHeader)
		if authHeader == "" {
			response.Unauthorized(c, errors.ErrUnauthorized, "missing authorization header")
			c.Abort()
			return
		}

		if !strings.HasPrefix(authHeader, BearerPrefix) {
			response.Unauthorized(c, errors.ErrUnauthorized, "invalid authorization format")
			c.Abort()
			return
		}

		tokenString := strings.TrimPrefix(authHeader, BearerPrefix)
		if tokenString == "" {
			response.Unauthorized(c, errors.ErrUnauthorized, "missing token")
			c.Abort()
			return
		}

		claims, err := jwtManager.ValidateToken(tokenString)
		if err != nil {
			if err == security.ErrExpiredToken {
				response.Unauthorized(c, errors.ErrUnauthorized, "token has expired")
			} else {
				response.Unauthorized(c, errors.ErrUnauthorized, "invalid token")
			}
			c.Abort()
			return
		}

		userCtx := UserContext{
			UserID:     claims.UserID,
			Username:   claims.Username,
			Role:       claims.Role,
			MerchantID: claims.MerchantID,
		}
		c.Set(UserContextKey, userCtx)
		c.Next()
	}
}

func GetUserContext(c *gin.Context) (*UserContext, bool) {
	val, exists := c.Get(UserContextKey)
	if !exists {
		return nil, false
	}
	userCtx, ok := val.(UserContext)
	if !ok {
		return nil, false
	}
	return &userCtx, true
}

func GetUserID(c *gin.Context) (uint, bool) {
	userCtx, exists := GetUserContext(c)
	if !exists {
		return 0, false
	}
	return userCtx.UserID, true
}

func GetUsername(c *gin.Context) (string, bool) {
	userCtx, exists := GetUserContext(c)
	if !exists {
		return "", false
	}
	return userCtx.Username, true
}

func GetUserRole(c *gin.Context) (security.Role, bool) {
	userCtx, exists := GetUserContext(c)
	if !exists {
		return "", false
	}
	return userCtx.Role, true
}

func GetMerchantID(c *gin.Context) (*uint, bool) {
	userCtx, exists := GetUserContext(c)
	if !exists {
		return nil, false
	}
	return userCtx.MerchantID, true
}

func OptionalJWTAuth(jwtManager *security.JWTManager) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader(AuthorizationHeader)
		if authHeader == "" {
			c.Next()
			return
		}

		if !strings.HasPrefix(authHeader, BearerPrefix) {
			c.Next()
			return
		}

		tokenString := strings.TrimPrefix(authHeader, BearerPrefix)
		if tokenString == "" {
			c.Next()
			return
		}

		claims, err := jwtManager.ValidateToken(tokenString)
		if err != nil {
			c.Next()
			return
		}

		userCtx := UserContext{
			UserID:     claims.UserID,
			Username:   claims.Username,
			Role:       claims.Role,
			MerchantID: claims.MerchantID,
		}
		c.Set(UserContextKey, userCtx)
		c.Next()
	}
}
