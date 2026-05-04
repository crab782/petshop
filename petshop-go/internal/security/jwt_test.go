package security

import (
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/stretchr/testify/assert"
)

func TestGenerateToken(t *testing.T) {
	secretKey := "test-secret-key-for-jwt-signing"
	tokenDuration := time.Hour
	manager := NewJWTManager(secretKey, tokenDuration)

	tests := []struct {
		name       string
		userID     uint
		username   string
		role       Role
		merchantID *uint
	}{
		{
			name:     "user token",
			userID:   1,
			username: "testuser",
			role:     RoleUser,
		},
		{
			name:     "merchant token",
			userID:   2,
			username: "merchant1",
			role:     RoleMerchant,
		},
		{
			name:     "admin token",
			userID:   3,
			username: "admin",
			role:     RoleAdmin,
		},
		{
			name:       "merchant with merchant ID",
			userID:     4,
			username:   "merchant2",
			role:       RoleMerchant,
			merchantID: ptrUint(100),
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			token, err := manager.GenerateToken(tt.userID, tt.username, tt.role, tt.merchantID)
			assert.NoError(t, err)
			assert.NotEmpty(t, token)

			claims, err := manager.ValidateToken(token)
			assert.NoError(t, err)
			assert.NotNil(t, claims)
			assert.Equal(t, tt.userID, claims.UserID)
			assert.Equal(t, tt.username, claims.Username)
			assert.Equal(t, tt.role, claims.Role)
		})
	}
}

func TestValidateToken(t *testing.T) {
	secretKey := "test-secret-key"
	tokenDuration := time.Hour
	manager := NewJWTManager(secretKey, tokenDuration)

	t.Run("valid token", func(t *testing.T) {
		token, err := manager.GenerateToken(1, "testuser", RoleUser, nil)
		assert.NoError(t, err)

		claims, err := manager.ValidateToken(token)
		assert.NoError(t, err)
		assert.NotNil(t, claims)
		assert.Equal(t, uint(1), claims.UserID)
		assert.Equal(t, "testuser", claims.Username)
		assert.Equal(t, RoleUser, claims.Role)
	})

	t.Run("invalid token format", func(t *testing.T) {
		claims, err := manager.ValidateToken("invalid.token.here")
		assert.Error(t, err)
		assert.Nil(t, claims)
		assert.Equal(t, ErrInvalidToken, err)
	})

	t.Run("empty token", func(t *testing.T) {
		claims, err := manager.ValidateToken("")
		assert.Error(t, err)
		assert.Nil(t, claims)
		assert.Equal(t, ErrInvalidToken, err)
	})

	t.Run("token with wrong secret", func(t *testing.T) {
		otherManager := NewJWTManager("different-secret", tokenDuration)
		token, err := otherManager.GenerateToken(1, "testuser", RoleUser, nil)
		assert.NoError(t, err)

		claims, err := manager.ValidateToken(token)
		assert.Error(t, err)
		assert.Nil(t, claims)
		assert.Equal(t, ErrInvalidToken, err)
	})
}

func TestExpiredToken(t *testing.T) {
	secretKey := "test-secret-key"
	tokenDuration := time.Nanosecond
	manager := NewJWTManager(secretKey, tokenDuration)

	token, err := manager.GenerateToken(1, "testuser", RoleUser, nil)
	assert.NoError(t, err)

	time.Sleep(time.Millisecond)

	claims, err := manager.ValidateToken(token)
	assert.Error(t, err)
	assert.Nil(t, claims)
	assert.Equal(t, ErrExpiredToken, err)
}

func TestRefreshToken(t *testing.T) {
	secretKey := "test-secret-key"
	tokenDuration := time.Hour
	manager := NewJWTManager(secretKey, tokenDuration)

	var merchantID uint = 100
	originalClaims := &Claims{
		UserID:     1,
		Username:   "testuser",
		Role:       RoleMerchant,
		MerchantID: &merchantID,
	}

	newToken, err := manager.RefreshToken(originalClaims)
	assert.NoError(t, err)
	assert.NotEmpty(t, newToken)

	claims, err := manager.ValidateToken(newToken)
	assert.NoError(t, err)
	assert.NotNil(t, claims)
	assert.Equal(t, originalClaims.UserID, claims.UserID)
	assert.Equal(t, originalClaims.Username, claims.Username)
	assert.Equal(t, originalClaims.Role, claims.Role)
}

func TestGenerateAccessToken(t *testing.T) {
	secretKey := "test-secret-key"
	tokenDuration := time.Hour
	manager := NewJWTManager(secretKey, tokenDuration)

	token, err := manager.GenerateAccessToken(1, "testuser", RoleUser, nil)
	assert.NoError(t, err)
	assert.NotEmpty(t, token)

	claims, err := manager.ValidateToken(token)
	assert.NoError(t, err)
	assert.Equal(t, uint(1), claims.UserID)
}

func TestGenerateRefreshToken(t *testing.T) {
	secretKey := "test-secret-key"
	tokenDuration := time.Hour
	manager := NewJWTManager(secretKey, tokenDuration)

	token, err := manager.GenerateRefreshToken(1, "testuser", RoleUser, nil)
	assert.NoError(t, err)
	assert.NotEmpty(t, token)

	claims, err := manager.ValidateToken(token)
	assert.NoError(t, err)
	assert.Equal(t, uint(1), claims.UserID)
}

func TestRoleConstants(t *testing.T) {
	assert.Equal(t, Role("user"), RoleUser)
	assert.Equal(t, Role("merchant"), RoleMerchant)
	assert.Equal(t, Role("admin"), RoleAdmin)
}

func TestClaimsStructure(t *testing.T) {
	secretKey := "test-secret-key"
	tokenDuration := time.Hour
	manager := NewJWTManager(secretKey, tokenDuration)

	var merchantID uint = 50
	token, err := manager.GenerateToken(10, "testuser", RoleMerchant, &merchantID)
	assert.NoError(t, err)

	claims, err := manager.ValidateToken(token)
	assert.NoError(t, err)

	assert.Equal(t, uint(10), claims.UserID)
	assert.Equal(t, "testuser", claims.Username)
	assert.Equal(t, RoleMerchant, claims.Role)
	assert.NotNil(t, claims.MerchantID)
	assert.Equal(t, uint(50), *claims.MerchantID)
	assert.Equal(t, "petshop-go", claims.Issuer)
	assert.Equal(t, "testuser", claims.Subject)
}

func TestTokenWithDifferentRoles(t *testing.T) {
	secretKey := "test-secret-key"
	tokenDuration := time.Hour
	manager := NewJWTManager(secretKey, tokenDuration)

	roles := []Role{RoleUser, RoleMerchant, RoleAdmin}
	for _, role := range roles {
		t.Run(string(role), func(t *testing.T) {
			token, err := manager.GenerateToken(1, "user", role, nil)
			assert.NoError(t, err)

			claims, err := manager.ValidateToken(token)
			assert.NoError(t, err)
			assert.Equal(t, role, claims.Role)
		})
	}
}

func TestMalformedToken(t *testing.T) {
	secretKey := "test-secret-key"
	tokenDuration := time.Hour
	manager := NewJWTManager(secretKey, tokenDuration)

	malformedTokens := []string{
		"not.a.jwt.token",
		"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
		"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.",
		"",
		"   ",
	}

	for _, token := range malformedTokens {
		t.Run(token, func(t *testing.T) {
			claims, err := manager.ValidateToken(token)
			assert.Error(t, err)
			assert.Nil(t, claims)
		})
	}
}

func TestNewJWTManager(t *testing.T) {
	tests := []struct {
		name        string
		secretKey   string
		duration    time.Duration
	}{
		{name: "normal", secretKey: "secret123", duration: time.Hour},
		{name: "empty secret", secretKey: "", duration: time.Hour},
		{name: "long secret", secretKey: "averylongsecretkeythatexceedstheusuallength", duration: time.Hour},
		{name: "short duration", secretKey: "secret", duration: time.Second},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			manager := NewJWTManager(tt.secretKey, tt.duration)
			assert.NotNil(t, manager)
		})
	}
}

func TestErrorConstants(t *testing.T) {
	assert.NotNil(t, ErrInvalidToken)
	assert.NotNil(t, ErrExpiredToken)
	assert.Equal(t, "invalid token", ErrInvalidToken.Error())
	assert.Equal(t, "token has expired", ErrExpiredToken.Error())
}

func ptrUint(v uint) *uint {
	return &v
}
