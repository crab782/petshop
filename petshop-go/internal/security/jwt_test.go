package security

import (
	"testing"
	"time"
)

func TestGenerateAndParse(t *testing.T) {
	m := NewManager("test-secret-key-for-jwt-token-generation-and-validation-256bits", time.Hour)
	token, err := m.Generate("subject-1", map[string]any{"role": "owner", "merchantId": 2})
	if err != nil {
		t.Fatal(err)
	}
	claims, err := m.Parse(token)
	if err != nil {
		t.Fatal(err)
	}
	if claims["sub"] != "subject-1" || claims["role"] != "owner" {
		t.Fatalf("unexpected claims: %v", claims)
	}
}

func TestParseRejectsInvalidToken(t *testing.T) {
	m := NewManager("test-secret-key-for-jwt-token-generation-and-validation-256bits", time.Hour)
	if _, err := m.Parse("not-a-token"); err == nil {
		t.Fatal("expected error for invalid token")
	}
}
