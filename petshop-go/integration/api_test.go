package integration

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

func setupTestRouter() *gin.Engine {
	router := gin.New()
	return router
}

func TestHealthEndpoint(t *testing.T) {
	router := setupTestRouter()
	router.GET("/health", func(c *gin.Context) {
		response.Success(c, gin.H{
			"status":    "healthy",
			"timestamp": time.Now().Unix(),
		})
	})

	req := httptest.NewRequest(http.MethodGet, "/health", nil)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusOK, w.Code)

	var resp response.Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 0, resp.Code)
	assert.Equal(t, "success", resp.Message)
}

func TestAPIResponseFormat(t *testing.T) {
	router := setupTestRouter()
	router.GET("/api/data", func(c *gin.Context) {
		response.Success(c, gin.H{
			"key": "value",
			"num": 42,
		})
	})

	req := httptest.NewRequest(http.MethodGet, "/api/data", nil)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusOK, w.Code)

	var resp response.Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 0, resp.Code)
	assert.Equal(t, "success", resp.Message)
	assert.NotNil(t, resp.Data)
}

func TestNotFoundEndpoint(t *testing.T) {
	router := setupTestRouter()

	req := httptest.NewRequest(http.MethodGet, "/nonexistent", nil)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusNotFound, w.Code)
}

func TestUnauthorizedAccess(t *testing.T) {
	router := setupTestRouter()
	router.GET("/protected", func(c *gin.Context) {
		response.Unauthorized(c, nil, "authentication required")
	})

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusUnauthorized, w.Code)

	var resp response.Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 401, resp.Code)
}

func TestJWTAuthenticationFlow(t *testing.T) {
	manager := security.NewJWTManager("test-secret-key", time.Hour)
	router := gin.New()

	router.POST("/login", func(c *gin.Context) {
		token, _ := manager.GenerateToken(1, "testuser", security.RoleUser, nil)
		response.Success(c, gin.H{
			"token": token,
		})
	})

	router.GET("/profile", func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			response.Unauthorized(c, nil, "missing token")
			return
		}

		token := authHeader[7:]
		claims, err := manager.ValidateToken(token)
		if err != nil {
			response.Unauthorized(c, err, "invalid token")
			return
		}

		response.Success(c, gin.H{
			"user_id":  claims.UserID,
			"username": claims.Username,
			"role":     claims.Role,
		})
	})

	t.Run("login and access protected resource", func(t *testing.T) {
		loginReq := httptest.NewRequest(http.MethodPost, "/login", nil)
		loginW := httptest.NewRecorder()
		router.ServeHTTP(loginW, loginReq)

		assert.Equal(t, http.StatusOK, loginW.Code)

		var loginResp response.Response
		err := json.Unmarshal(loginW.Body.Bytes(), &loginResp)
		assert.NoError(t, err)

		token, ok := loginResp.Data.(map[string]interface{})["token"].(string)
		assert.True(t, ok)
		assert.NotEmpty(t, token)

		profileReq := httptest.NewRequest(http.MethodGet, "/profile", nil)
		profileReq.Header.Set("Authorization", "Bearer "+token)
		profileW := httptest.NewRecorder()

		router.ServeHTTP(profileW, profileReq)

		assert.Equal(t, http.StatusOK, profileW.Code)

		var profileResp response.Response
		err = json.Unmarshal(profileW.Body.Bytes(), &profileResp)
		assert.NoError(t, err)
		assert.Equal(t, 0, profileResp.Code)
	})

	t.Run("access without token", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/profile", nil)
		w := httptest.NewRecorder()

		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusUnauthorized, w.Code)
	})

	t.Run("access with invalid token", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/profile", nil)
		req.Header.Set("Authorization", "Bearer invalid.token.here")
		w := httptest.NewRecorder()

		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusUnauthorized, w.Code)
	})
}

func TestCreateResourceEndpoint(t *testing.T) {
	router := setupTestRouter()
	router.POST("/users", func(c *gin.Context) {
		response.Created(c, gin.H{
			"id":      1,
			"message": "user created",
		})
	})

	req := httptest.NewRequest(http.MethodPost, "/users", nil)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusCreated, w.Code)

	var resp response.Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 0, resp.Code)
	assert.Equal(t, "created", resp.Message)
}

func TestBadRequestEndpoint(t *testing.T) {
	router := setupTestRouter()
	router.POST("/validate", func(c *gin.Context) {
		response.BadRequest(c, nil, "invalid input")
	})

	req := httptest.NewRequest(http.MethodPost, "/validate", nil)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusBadRequest, w.Code)

	var resp response.Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 400, resp.Code)
	assert.Equal(t, "invalid input", resp.Message)
}

func TestInternalServerError(t *testing.T) {
	router := setupTestRouter()
	router.GET("/error", func(c *gin.Context) {
		response.InternalError(c, "database connection failed")
	})

	req := httptest.NewRequest(http.MethodGet, "/error", nil)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusInternalServerError, w.Code)

	var resp response.Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 500, resp.Code)
}

func TestMultipleEndpoints(t *testing.T) {
	router := setupTestRouter()

	router.GET("/items", func(c *gin.Context) {
		items := []map[string]interface{}{
			{"id": 1, "name": "item1"},
			{"id": 2, "name": "item2"},
		}
		response.Success(c, items)
	})

	router.GET("/items/:id", func(c *gin.Context) {
		id := c.Param("id")
		response.Success(c, gin.H{
			"id":   id,
			"name": "item" + id,
		})
	})

	t.Run("list items", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/items", nil)
		w := httptest.NewRecorder()

		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)

		var resp response.Response
		err := json.Unmarshal(w.Body.Bytes(), &resp)
		assert.NoError(t, err)
		assert.Equal(t, 0, resp.Code)
	})

	t.Run("get single item", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/items/42", nil)
		w := httptest.NewRecorder()

		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})
}

func TestCORSHeaders(t *testing.T) {
	router := setupTestRouter()
	router.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Next()
	})
	router.GET("/api", func(c *gin.Context) {
		response.Success(c, nil)
	})

	req := httptest.NewRequest(http.MethodGet, "/api", nil)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, req)

	assert.Equal(t, "*", w.Header().Get("Access-Control-Allow-Origin"))
	assert.Contains(t, w.Header().Get("Access-Control-Allow-Methods"), "GET")
}
