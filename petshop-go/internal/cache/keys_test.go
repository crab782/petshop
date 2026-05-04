package cache

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
)

func TestKeyPrefixes(t *testing.T) {
	assert.Equal(t, "petshop:user:", CacheKeyUserPrefix)
	assert.Equal(t, "petshop:merchant:", CacheKeyMerchantPrefix)
	assert.Equal(t, "petshop:product:", CacheKeyProductPrefix)
	assert.Equal(t, "petshop:service:", CacheKeyServicePrefix)
	assert.Equal(t, "petshop:search:", CacheKeySearchPrefix)
	assert.Equal(t, "petshop:session:", CacheKeySessionPrefix)
}

func TestUserKey(t *testing.T) {
	tests := []struct {
		name     string
		userId   string
		expected string
	}{
		{name: "numeric id", userId: "123", expected: "petshop:user:123"},
		{name: "string id", userId: "abc", expected: "petshop:user:abc"},
		{name: "uuid style", userId: "550e8400-e29b-41d4-a716-446655440000", expected: "petshop:user:550e8400-e29b-41d4-a716-446655440000"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := UserKey(tt.userId)
			assert.Equal(t, tt.expected, result)
		})
	}
}

func TestMerchantKey(t *testing.T) {
	tests := []struct {
		name       string
		merchantId string
		expected   string
	}{
		{name: "numeric id", merchantId: "1", expected: "petshop:merchant:1"},
		{name: "string id", merchantId: "merchant_001", expected: "petshop:merchant:merchant_001"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := MerchantKey(tt.merchantId)
			assert.Equal(t, tt.expected, result)
		})
	}
}

func TestProductKey(t *testing.T) {
	tests := []struct {
		name      string
		productId string
		expected  string
	}{
		{name: "numeric id", productId: "100", expected: "petshop:product:100"},
		{name: "string id", productId: "PROD-001", expected: "petshop:product:PROD-001"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := ProductKey(tt.productId)
			assert.Equal(t, tt.expected, result)
		})
	}
}

func TestServiceKey(t *testing.T) {
	tests := []struct {
		name      string
		serviceId string
		expected  string
	}{
		{name: "numeric id", serviceId: "50", expected: "petshop:service:50"},
		{name: "string id", serviceId: "SVC-GROOMING", expected: "petshop:service:SVC-GROOMING"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := ServiceKey(tt.serviceId)
			assert.Equal(t, tt.expected, result)
		})
	}
}

func TestSearchKey(t *testing.T) {
	tests := []struct {
		name     string
		keyword  string
		expected string
	}{
		{name: "simple keyword", keyword: "dog food", expected: "petshop:search:dog food"},
		{name: "chinese keyword", keyword: "猫粮", expected: "petshop:search:猫粮"},
		{name: "empty keyword", keyword: "", expected: "petshop:search:"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := SearchKey(tt.keyword)
			assert.Equal(t, tt.expected, result)
		})
	}
}

func TestSessionKey(t *testing.T) {
	tests := []struct {
		name      string
		sessionId string
		expected  string
	}{
		{name: "uuid session", sessionId: "sess_abc123", expected: "petshop:session:sess_abc123"},
		{name: "random session", sessionId: "random-session-id", expected: "petshop:session:random-session-id"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := SessionKey(tt.sessionId)
			assert.Equal(t, tt.expected, result)
		})
	}
}

func TestUserListKey(t *testing.T) {
	result := UserListKey()
	assert.Equal(t, "petshop:user:list", result)
}

func TestMerchantListKey(t *testing.T) {
	result := MerchantListKey()
	assert.Equal(t, "petshop:merchant:list", result)
}

func TestProductListKey(t *testing.T) {
	result := ProductListKey()
	assert.Equal(t, "petshop:product:list", result)
}

func TestServiceListKey(t *testing.T) {
	result := ServiceListKey()
	assert.Equal(t, "petshop:service:list", result)
}

func TestKeyGenerationConsistency(t *testing.T) {
	id := "12345"

	userKey1 := UserKey(id)
	userKey2 := UserKey(id)
	assert.Equal(t, userKey1, userKey2)

	merchantKey1 := MerchantKey(id)
	merchantKey2 := MerchantKey(id)
	assert.Equal(t, merchantKey1, merchantKey2)
}

func TestKeyPrefixUniqueness(t *testing.T) {
	prefixes := []string{
		CacheKeyUserPrefix,
		CacheKeyMerchantPrefix,
		CacheKeyProductPrefix,
		CacheKeyServicePrefix,
		CacheKeySearchPrefix,
		CacheKeySessionPrefix,
	}

	for i := range prefixes {
		for j := range prefixes {
			if i != j {
				assert.NotEqual(t, prefixes[i], prefixes[j])
			}
		}
	}
}

func TestExpirationConstants(t *testing.T) {
	assert.Equal(t, 5*time.Minute, CacheExpireShort)
	assert.Equal(t, 15*time.Minute, CacheExpireMedium)
	assert.Equal(t, 1*time.Hour, CacheExpireLong)
	assert.Equal(t, 24*time.Hour, CacheExpireSession)
}

func TestExpirationValues(t *testing.T) {
	tests := []struct {
		name     string
		expire   time.Duration
		expected time.Duration
	}{
		{name: "short expiration", expire: CacheExpireShort, expected: 5 * time.Minute},
		{name: "medium expiration", expire: CacheExpireMedium, expected: 15 * time.Minute},
		{name: "long expiration", expire: CacheExpireLong, expected: 1 * time.Hour},
		{name: "session expiration", expire: CacheExpireSession, expected: 24 * time.Hour},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.Equal(t, tt.expected, tt.expire)
		})
	}
}
