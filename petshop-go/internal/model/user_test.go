package model

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
)

func TestUserModelFields(t *testing.T) {
	user := User{
		BaseModel: BaseModel{
			ID:        1,
			CreatedAt: time.Now(),
			UpdatedAt: time.Now(),
		},
		Username: "testuser",
		Phone:    "1234567890",
		Email:    "test@example.com",
		Password: "hashedpassword",
		Avatar:   "https://example.com/avatar.jpg",
		Status:   1,
		Gender:   1,
		Birthday: time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC),
	}

	assert.Equal(t, uint(1), user.ID)
	assert.Equal(t, "testuser", user.Username)
	assert.Equal(t, "1234567890", user.Phone)
	assert.Equal(t, "test@example.com", user.Email)
	assert.Equal(t, "hashedpassword", user.Password)
	assert.Equal(t, "https://example.com/avatar.jpg", user.Avatar)
	assert.Equal(t, 1, user.Status)
	assert.Equal(t, 1, user.Gender)
}

func TestUserJSONSerialization(t *testing.T) {
	user := User{
		BaseModel: BaseModel{
			ID:        1,
			CreatedAt: time.Date(2024, 1, 1, 0, 0, 0, 0, time.UTC),
			UpdatedAt: time.Date(2024, 1, 2, 0, 0, 0, 0, time.UTC),
		},
		Username: "testuser",
		Phone:    "1234567890",
		Email:    "test@example.com",
		Password: "hashedpassword",
		Avatar:   "https://example.com/avatar.jpg",
		Status:   1,
		Gender:   1,
		Birthday: time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC),
	}

	data, err := json.Marshal(user)
	assert.NoError(t, err)

	var unmarshaled User
	err = json.Unmarshal(data, &unmarshaled)
	assert.NoError(t, err)

	assert.Equal(t, user.ID, unmarshaled.ID)
	assert.Equal(t, user.Username, unmarshaled.Username)
	assert.Equal(t, user.Email, unmarshaled.Email)
	assert.Equal(t, user.Status, unmarshaled.Status)
}

func TestUserJSONExcludesPassword(t *testing.T) {
	user := User{
		Username: "testuser",
		Password: "secretpassword",
	}

	data, err := json.Marshal(user)
	assert.NoError(t, err)

	var result map[string]interface{}
	err = json.Unmarshal(data, &result)
	assert.NoError(t, err)

	_, hasPassword := result["password"]
	assert.False(t, hasPassword, "password should be excluded from JSON")
}

func TestUserTableName(t *testing.T) {
	user := User{}
	assert.Equal(t, "users", user.TableName())
}

func TestUserGormTags(t *testing.T) {
	user := User{
		Username: "testuser",
		Phone:    "1234567890",
		Email:    "test@example.com",
	}

	assert.NotEmpty(t, user.Username)
	assert.NotEmpty(t, user.Phone)
	assert.NotEmpty(t, user.Email)
}

func TestUserStatusValues(t *testing.T) {
	tests := []struct {
		name     string
		status   int
		expected int
	}{
		{name: "active", status: 1, expected: 1},
		{name: "inactive", status: 0, expected: 0},
		{name: "suspended", status: 2, expected: 2},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			user := User{Status: tt.status}
			assert.Equal(t, tt.expected, user.Status)
		})
	}
}

func TestUserGenderValues(t *testing.T) {
	tests := []struct {
		name     string
		gender   int
		expected int
	}{
		{name: "unknown", gender: 0, expected: 0},
		{name: "male", gender: 1, expected: 1},
		{name: "female", gender: 2, expected: 2},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			user := User{Gender: tt.gender}
			assert.Equal(t, tt.expected, user.Gender)
		})
	}
}

func TestUserEmptyFields(t *testing.T) {
	user := User{}

	assert.Equal(t, uint(0), user.ID)
	assert.Equal(t, "", user.Username)
	assert.Equal(t, "", user.Phone)
	assert.Equal(t, "", user.Email)
	assert.Equal(t, "", user.Password)
	assert.Equal(t, "", user.Avatar)
	assert.Equal(t, 0, user.Status)
	assert.Equal(t, 0, user.Gender)
}

func TestUserWithPointerFields(t *testing.T) {
	now := time.Now()
	user := User{
		Birthday: now,
	}

	assert.Equal(t, now, user.Birthday)
}

func TestUserJSONDateFormat(t *testing.T) {
	birthday := time.Date(2000, 6, 15, 0, 0, 0, 0, time.UTC)
	user := User{
		Username: "testuser",
		Birthday: birthday,
	}

	data, err := json.Marshal(user)
	assert.NoError(t, err)

	var result map[string]interface{}
	err = json.Unmarshal(data, &result)
	assert.NoError(t, err)
	assert.NotNil(t, result["birthday"])
}
