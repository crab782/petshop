package middleware

import (
	"strings"

	"petshop-go/internal/repository"
	"petshop-go/internal/security"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

const identityKey = "authIdentity"

// Identity is the authenticated caller resolved from a JWT.
type Identity struct {
	UserID      uint
	Subject     string
	UserType    string // user / merchant / admin
	Role        string
	MerchantID  uint
	Permissions []string
}

func setIdentity(c *gin.Context, id *Identity) {
	c.Set(identityKey, id)
}

// GetIdentity returns the identity set by JWTAuth.
func GetIdentity(c *gin.Context) (*Identity, bool) {
	v, ok := c.Get(identityKey)
	if !ok {
		return nil, false
	}
	id, ok := v.(*Identity)
	return id, ok
}

func isPublicPath(path string) bool {
	switch path {
	case "/ping", "/healthz", "/readyz", "/register/user", "/register/merchant", "/login", "/logout",
		"/api/auth/login", "/api/auth/register", "/api/auth/logout", "/api/auth/sendVerifyCode", "/api/auth/resetPassword",
		"/api/auth/merchant/login", "/api/auth/merchant/register", "/api/auth/admin/login", "/api/auth/admin/register",
		"/api/auth/merchant/staff/login",
		"/api/mobile/auth/refresh":
		return true
	}
	if strings.HasPrefix(path, "/uploads") {
		return true
	}
	if strings.HasPrefix(path, "/api/public/") {
		return true
	}
	if strings.HasPrefix(path, "/api/merchant/category-access-rules/requirements/") {
		return true
	}
	if path == "/api/merchant/service-templates/available" {
		return true
	}
	if strings.HasPrefix(path, "/api/merchant/oa/") {
		return true
	}
	return false
}

// JWTAuth parses `Authorization: Bearer <token>` and resolves the caller.
// Resolution order follows Java: claims-based merchant token, then DB lookup
// user by phone, merchant by phone/email, admin by username.
func JWTAuth(manager *security.Manager, repo repository.AuthRepository) gin.HandlerFunc {
	return func(c *gin.Context) {
		if isPublicPath(c.Request.URL.Path) {
			c.Next()
			return
		}
		header := c.GetHeader("Authorization")
		if !strings.HasPrefix(header, "Bearer ") {
			response.Error(c, 401, 401, "Unauthorized")
			c.Abort()
			return
		}
		token := strings.TrimSpace(strings.TrimPrefix(header, "Bearer "))
		claims, err := manager.Parse(token)
		if err != nil {
			response.Error(c, 401, 401, "Unauthorized")
			c.Abort()
			return
		}

		subject, _ := claims["sub"].(string)
		if subject == "" {
			response.Error(c, 401, 401, "Unauthorized")
			c.Abort()
			return
		}

		if userType, _ := claims["userType"].(string); userType == "merchant" {
			identity := &Identity{
				Subject:  subject,
				UserType: "merchant",
			}
			if role, ok := claims["role"].(string); ok {
				identity.Role = role
			}
			if merchantID, ok := numberClaim(claims["merchantId"]); ok {
				identity.MerchantID = merchantID
			}
			// Never trust a claims-based merchant token when the merchant no longer exists
			// or is no longer approved (matches Java MerchantPermissionFilter / MerchantLogin).
			if identity.MerchantID != 0 {
				merchant, err := repo.FindMerchantByID(c.Request.Context(), identity.MerchantID)
				if err != nil || merchant == nil || merchant.Status != "approved" {
					response.Error(c, 401, 401, "Unauthorized")
					c.Abort()
					return
				}
			}
			if perms, ok := claims["permissions"].([]any); ok {
				for _, p := range perms {
					if s, ok := p.(string); ok {
						identity.Permissions = append(identity.Permissions, s)
					}
				}
			}
			setIdentity(c, identity)
			c.Next()
			return
		}

		ctx := c.Request.Context()
		if user, err := repo.FindUserByPhone(ctx, subject); err == nil && user != nil {
			setIdentity(c, &Identity{UserID: user.ID, Subject: user.Phone, UserType: "user", Role: "user"})
			c.Next()
			return
		}
		if merchant, err := repo.FindMerchantByPhone(ctx, subject); err == nil && merchant != nil {
			setIdentity(c, &Identity{Subject: merchant.Phone, UserType: "merchant", Role: "merchant", MerchantID: merchant.ID})
			c.Next()
			return
		}
		if strings.Contains(subject, "@") {
			if merchant, err := repo.FindMerchantByEmail(ctx, subject); err == nil && merchant != nil {
				setIdentity(c, &Identity{Subject: merchant.Phone, UserType: "merchant", Role: "merchant", MerchantID: merchant.ID})
				c.Next()
				return
			}
		}
		if admin, err := repo.FindAdminByUsername(ctx, subject); err == nil && admin != nil {
			setIdentity(c, &Identity{Subject: admin.Username, UserType: "admin", Role: "admin"})
			c.Next()
			return
		}

		response.Error(c, 401, 401, "Unauthorized")
		c.Abort()
	}
}

func numberClaim(v any) (uint, bool) {
	switch n := v.(type) {
	case float64:
		return uint(n), true
	case uint:
		return n, true
	case int:
		return uint(n), true
	}
	return 0, false
}

// RequireRoles allows only the given role names (identity.Role).
func RequireRoles(roles ...string) gin.HandlerFunc {
	allowed := make(map[string]bool, len(roles))
	for _, r := range roles {
		allowed[r] = true
	}
	return func(c *gin.Context) {
		id, ok := GetIdentity(c)
		if !ok {
			response.Error(c, 401, 401, "Unauthorized")
			c.Abort()
			return
		}
		if !allowed[id.Role] && !allowed[id.UserType] {
			response.Error(c, 403, 403, "Forbidden")
			c.Abort()
			return
		}
		c.Next()
	}
}

// silence unused import if jwt.MapClaims type changes
var _ = jwt.MapClaims{}

// RoleByPath enforces a role based on the URL prefix.
// It must run after JWTAuth so an identity is present.
func RoleByPath() gin.HandlerFunc {
	return func(c *gin.Context) {
		path := c.Request.URL.Path
		if isPublicPath(path) {
			c.Next()
			return
		}
		id, ok := GetIdentity(c)
		if !ok {
			response.Error(c, 401, 401, "Unauthorized")
			c.Abort()
			return
		}
		// public auth endpoints are not protected by this middleware in practice,
		// but keep them allowed just in case.
		if strings.HasPrefix(path, "/api/auth") || strings.HasPrefix(path, "/api/mobile/auth") {
			c.Next()
			return
		}
		if strings.HasPrefix(path, "/api/admin") {
			if id.Role != "admin" && id.UserType != "admin" {
				response.Error(c, 403, 403, "权限不足，无法访问该资源")
				c.Abort()
				return
			}
		} else if strings.HasPrefix(path, "/api/merchant") {
			if id.UserType != "merchant" && id.UserType != "admin" {
				response.Error(c, 403, 403, "Forbidden")
				c.Abort()
				return
			}
		} else if strings.HasPrefix(path, "/api/user") {
			if id.UserType != "user" && id.UserType != "merchant" && id.UserType != "admin" {
				response.Error(c, 403, 403, "Forbidden")
				c.Abort()
				return
			}
		}
		c.Next()
	}
}
