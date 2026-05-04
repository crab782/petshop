package middleware

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"petshop-go/internal/security"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
)

func init() {
	gin.SetMode(gin.TestMode)
}

func createTestJWTManager() *security.JWTManager {
	return security.NewJWTManager("test-secret-key-for-testing", time.Hour)
}

func TestJWTAuthMiddleware(t *testing.T) {
	manager := createTestJWTManager()

	tests := []struct {
		name           string
		setupAuth      func() string
		expectedStatus  int
		expectedCode    int
		checkUserCtx    bool
		expectedUserID  uint
		expectedRole    security.Role
	}{
		{
			name: "valid token",
			setupAuth: func() string {
				token, _ := manager.GenerateToken(1, "testuser", security.RoleUser, nil)
				return "Bearer " + token
			},
			expectedStatus: http.StatusOK,
			expectedCode:   0,
			checkUserCtx:   true,
			expectedUserID: 1,
			expectedRole:   security.RoleUser,
		},
		{
			name: "missing authorization header",
			setupAuth: func() string {
				return ""
			},
			expectedStatus: http.StatusUnauthorized,
			expectedCode:   401,
			checkUserCtx:   false,
		},
		{
			name: "invalid authorization format",
			setupAuth: func() string {
				return "InvalidFormat token"
			},
			expectedStatus: http.StatusUnauthorized,
			expectedCode:   401,
			checkUserCtx:   false,
		},
		{
			name: "missing token after Bearer",
			setupAuth: func() string {
				return "Bearer "
			},
			expectedStatus: http.StatusUnauthorized,
			expectedCode:   401,
			checkUserCtx:   false,
		},
		{
			name: "invalid token",
			setupAuth: func() string {
				return "Bearer invalid.token.here"
			},
			expectedStatus: http.StatusUnauthorized,
			expectedCode:   401,
			checkUserCtx:   false,
		},
		{
			name: "expired token",
			setupAuth: func() string {
				expiredManager := security.NewJWTManager("test-secret-key-for-testing", -time.Hour)
				token, _ := expiredManager.GenerateToken(1, "testuser", security.RoleUser, nil)
				return "Bearer " + token
			},
			expectedStatus: http.StatusUnauthorized,
			expectedCode:   401,
			checkUserCtx:   false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			router := gin.New()
			router.Use(JWTAuth(manager))
			router.GET("/test", func(c *gin.Context) {
				response.Success(c, gin.H{"status": "ok"})
			})

			req := httptest.NewRequest(http.MethodGet, "/test", nil)
			authHeader := tt.setupAuth()
			if authHeader != "" {
				req.Header.Set("Authorization", authHeader)
			}

			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)

			assert.Equal(t, tt.expectedStatus, w.Code)

			var resp response.Response
			err := json.Unmarshal(w.Body.Bytes(), &resp)
			assert.NoError(t, err)
			assert.Equal(t, tt.expectedCode, resp.Code)
		})
	}
}

func TestJWTAuthWithMerchantRole(t *testing.T) {
	manager := createTestJWTManager()
	var merchantID uint = 100

	router := gin.New()
	router.Use(JWTAuth(manager))
	router.GET("/test", func(c *gin.Context) {
		mid, ok := GetMerchantID(c)
		if ok {
			response.Success(c, gin.H{"merchant_id": *mid})
		} else {
			response.Success(c, gin.H{"merchant_id": nil})
		}
	})

	token, _ := manager.GenerateToken(1, "merchant", security.RoleMerchant, &merchantID)
	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	req.Header.Set("Authorization", "Bearer "+token)

	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusOK, w.Code)
}

func TestGetUserContext(t *testing.T) {
	manager := createTestJWTManager()

	t.Run("context exists", func(t *testing.T) {
		router := gin.New()
		router.Use(JWTAuth(manager))
		router.GET("/test", func(c *gin.Context) {
			userCtx, ok := GetUserContext(c)
			assert.True(t, ok)
			assert.NotNil(t, userCtx)
			response.Success(c, userCtx)
		})

		token, _ := manager.GenerateToken(42, "testuser", security.RoleUser, nil)
		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		req.Header.Set("Authorization", "Bearer "+token)

		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})

	t.Run("context does not exist", func(t *testing.T) {
		router := gin.New()
		router.GET("/test", func(c *gin.Context) {
			userCtx, ok := GetUserContext(c)
			assert.False(t, ok)
			assert.Nil(t, userCtx)
			response.Success(c, nil)
		})

		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})
}

func TestGetUserID(t *testing.T) {
	manager := createTestJWTManager()

	t.Run("valid user ID", func(t *testing.T) {
		router := gin.New()
		router.Use(JWTAuth(manager))
		router.GET("/test", func(c *gin.Context) {
			userID, ok := GetUserID(c)
			assert.True(t, ok)
			assert.Equal(t, uint(123), userID)
			response.Success(c, nil)
		})

		token, _ := manager.GenerateToken(123, "testuser", security.RoleUser, nil)
		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		req.Header.Set("Authorization", "Bearer "+token)

		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})

	t.Run("no user ID without auth", func(t *testing.T) {
		router := gin.New()
		router.GET("/test", func(c *gin.Context) {
			_, ok := GetUserID(c)
			assert.False(t, ok)
			response.Success(c, nil)
		})

		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})
}

func TestGetUsername(t *testing.T) {
	manager := createTestJWTManager()

	router := gin.New()
	router.Use(JWTAuth(manager))
	router.GET("/test", func(c *gin.Context) {
		username, ok := GetUsername(c)
		assert.True(t, ok)
		assert.Equal(t, "testuser", username)
		response.Success(c, nil)
	})

	token, _ := manager.GenerateToken(1, "testuser", security.RoleUser, nil)
	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	req.Header.Set("Authorization", "Bearer "+token)

	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusOK, w.Code)
}

func TestGetUserRole(t *testing.T) {
	manager := createTestJWTManager()

	tests := []struct {
		name         string
		role         security.Role
		expectedRole security.Role
	}{
		{name: "user role", role: security.RoleUser, expectedRole: security.RoleUser},
		{name: "merchant role", role: security.RoleMerchant, expectedRole: security.RoleMerchant},
		{name: "admin role", role: security.RoleAdmin, expectedRole: security.RoleAdmin},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			router := gin.New()
			router.Use(JWTAuth(manager))
			router.GET("/test", func(c *gin.Context) {
				role, ok := GetUserRole(c)
				assert.True(t, ok)
				assert.Equal(t, tt.expectedRole, role)
				response.Success(c, nil)
			})

			token, _ := manager.GenerateToken(1, "user", tt.role, nil)
			req := httptest.NewRequest(http.MethodGet, "/test", nil)
			req.Header.Set("Authorization", "Bearer "+token)

			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)

			assert.Equal(t, http.StatusOK, w.Code)
		})
	}
}

func TestGetMerchantID(t *testing.T) {
	manager := createTestJWTManager()

	t.Run("with merchant ID", func(t *testing.T) {
		router := gin.New()
		router.Use(JWTAuth(manager))
		router.GET("/test", func(c *gin.Context) {
			merchantID, ok := GetMerchantID(c)
			assert.True(t, ok)
			assert.NotNil(t, merchantID)
			assert.Equal(t, uint(50), *merchantID)
			response.Success(c, nil)
		})

		var mid uint = 50
		token, _ := manager.GenerateToken(1, "merchant", security.RoleMerchant, &mid)
		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		req.Header.Set("Authorization", "Bearer "+token)

		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})

	t.Run("without merchant ID", func(t *testing.T) {
		router := gin.New()
		router.Use(JWTAuth(manager))
		router.GET("/test", func(c *gin.Context) {
			merchantID, ok := GetMerchantID(c)
			assert.True(t, ok)
			assert.Nil(t, merchantID)
			response.Success(c, nil)
		})

		token, _ := manager.GenerateToken(1, "user", security.RoleUser, nil)
		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		req.Header.Set("Authorization", "Bearer "+token)

		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})
}

func TestOptionalJWTAuth(t *testing.T) {
	manager := createTestJWTManager()

	t.Run("with valid token", func(t *testing.T) {
		router := gin.New()
		router.Use(OptionalJWTAuth(manager))
		router.GET("/test", func(c *gin.Context) {
			userCtx, ok := GetUserContext(c)
			assert.True(t, ok)
			assert.NotNil(t, userCtx)
			response.Success(c, nil)
		})

		token, _ := manager.GenerateToken(1, "testuser", security.RoleUser, nil)
		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		req.Header.Set("Authorization", "Bearer "+token)

		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})

	t.Run("without token", func(t *testing.T) {
		router := gin.New()
		router.Use(OptionalJWTAuth(manager))
		router.GET("/test", func(c *gin.Context) {
			userCtx, ok := GetUserContext(c)
			assert.False(t, ok)
			assert.Nil(t, userCtx)
			response.Success(c, nil)
		})

		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})

	t.Run("with invalid token", func(t *testing.T) {
		router := gin.New()
		router.Use(OptionalJWTAuth(manager))
		router.GET("/test", func(c *gin.Context) {
			userCtx, ok := GetUserContext(c)
			assert.False(t, ok)
			assert.Nil(t, userCtx)
			response.Success(c, nil)
		})

		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		req.Header.Set("Authorization", "Bearer invalid.token")

		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})
}

func TestAuthorizationHeaderConstant(t *testing.T) {
	assert.Equal(t, "Authorization", AuthorizationHeader)
}

func TestBearerPrefixConstant(t *testing.T) {
	assert.Equal(t, "Bearer ", BearerPrefix)
}

func TestUserContextKeyConstant(t *testing.T) {
	assert.Equal(t, "user", UserContextKey)
}

func TestUserContext(t *testing.T) {
	var merchantID uint = 100
	userCtx := UserContext{
		UserID:     1,
		Username:   "testuser",
		Role:       security.RoleMerchant,
		MerchantID: &merchantID,
	}

	assert.Equal(t, uint(1), userCtx.UserID)
	assert.Equal(t, "testuser", userCtx.Username)
	assert.Equal(t, security.RoleMerchant, userCtx.Role)
	assert.NotNil(t, userCtx.MerchantID)
	assert.Equal(t, uint(100), *userCtx.MerchantID)
}

func TestUserContextNilMerchantID(t *testing.T) {
	userCtx := UserContext{
		UserID:     1,
		Username:   "testuser",
		Role:       security.RoleUser,
		MerchantID: nil,
	}

	assert.Equal(t, uint(1), userCtx.UserID)
	assert.Nil(t, userCtx.MerchantID)
}
