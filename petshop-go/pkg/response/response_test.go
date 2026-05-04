package response

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
)

func init() {
	gin.SetMode(gin.TestMode)
}

func TestSuccess(t *testing.T) {
	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)

	testData := map[string]string{"key": "value"}

	Success(c, testData)

	assert.Equal(t, http.StatusOK, w.Code)

	var resp Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 0, resp.Code)
	assert.Equal(t, "success", resp.Message)

	data, ok := resp.Data.(map[string]interface{})
	assert.True(t, ok)
	assert.Equal(t, "value", data["key"])
}

func TestCreated(t *testing.T) {
	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)

	testData := map[string]int{"id": 123}

	Created(c, testData)

	assert.Equal(t, http.StatusCreated, w.Code)

	var resp Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 0, resp.Code)
	assert.Equal(t, "created", resp.Message)
}

func TestBadRequest(t *testing.T) {
	tests := []struct {
		name    string
		err     error
		message string
	}{
		{
			name:    "with error object",
			err:     assert.AnError,
			message: "validation failed",
		},
		{
			name:    "with nil error",
			err:     nil,
			message: "bad input",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			w := httptest.NewRecorder()
			c, _ := gin.CreateTestContext(w)

			BadRequest(c, tt.err, tt.message)

			assert.Equal(t, http.StatusBadRequest, w.Code)

			var resp Response
			err := json.Unmarshal(w.Body.Bytes(), &resp)
			assert.NoError(t, err)
			assert.Equal(t, 400, resp.Code)
			assert.Equal(t, tt.message, resp.Message)
		})
	}
}

func TestUnauthorized(t *testing.T) {
	tests := []struct {
		name    string
		err     error
		message string
	}{
		{
			name:    "with error",
			err:     assert.AnError,
			message: "authentication required",
		},
		{
			name:    "with nil error",
			err:     nil,
			message: "please login",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			w := httptest.NewRecorder()
			c, _ := gin.CreateTestContext(w)

			Unauthorized(c, tt.err, tt.message)

			assert.Equal(t, http.StatusUnauthorized, w.Code)

			var resp Response
			err := json.Unmarshal(w.Body.Bytes(), &resp)
			assert.NoError(t, err)
			assert.Equal(t, 401, resp.Code)
			assert.Equal(t, tt.message, resp.Message)
		})
	}
}

func TestForbidden(t *testing.T) {
	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)

	Forbidden(c, "access denied")

	assert.Equal(t, http.StatusForbidden, w.Code)

	var resp Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 403, resp.Code)
	assert.Equal(t, "access denied", resp.Message)
}

func TestNotFound(t *testing.T) {
	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)

	NotFound(c, "resource not found")

	assert.Equal(t, http.StatusNotFound, w.Code)

	var resp Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 404, resp.Code)
	assert.Equal(t, "resource not found", resp.Message)
}

func TestInternalError(t *testing.T) {
	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)

	InternalError(c, "something went wrong")

	assert.Equal(t, http.StatusInternalServerError, w.Code)

	var resp Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 500, resp.Code)
	assert.Equal(t, "something went wrong", resp.Message)
}

func TestTooManyRequests(t *testing.T) {
	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)

	TooManyRequests(c, "rate limit exceeded")

	assert.Equal(t, http.StatusTooManyRequests, w.Code)

	var resp Response
	err := json.Unmarshal(w.Body.Bytes(), &resp)
	assert.NoError(t, err)
	assert.Equal(t, 429, resp.Code)
	assert.Equal(t, "rate limit exceeded", resp.Message)
}

func TestResponseStructure(t *testing.T) {
	tests := []struct {
		name           string
		respCode       int
		expectedCode   int
		expectedMsg    string
		expectedStatus int
	}{
		{name: "success", respCode: 0, expectedCode: 0, expectedMsg: "success", expectedStatus: http.StatusOK},
		{name: "created", respCode: 0, expectedCode: 0, expectedMsg: "created", expectedStatus: http.StatusCreated},
		{name: "bad_request", respCode: 400, expectedCode: 400, expectedMsg: "bad request", expectedStatus: http.StatusBadRequest},
		{name: "unauthorized", respCode: 401, expectedCode: 401, expectedMsg: "unauthorized", expectedStatus: http.StatusUnauthorized},
		{name: "forbidden", respCode: 403, expectedCode: 403, expectedMsg: "forbidden", expectedStatus: http.StatusForbidden},
		{name: "not_found", respCode: 404, expectedCode: 404, expectedMsg: "not found", expectedStatus: http.StatusNotFound},
		{name: "internal_error", respCode: 500, expectedCode: 500, expectedMsg: "internal error", expectedStatus: http.StatusInternalServerError},
		{name: "too_many_requests", respCode: 429, expectedCode: 429, expectedMsg: "rate limit", expectedStatus: http.StatusTooManyRequests},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			w := httptest.NewRecorder()
			c, _ := gin.CreateTestContext(w)

			var resp Response
			switch tt.expectedStatus {
			case http.StatusOK:
				Success(c, nil)
			case http.StatusCreated:
				Created(c, nil)
			case http.StatusBadRequest:
				BadRequest(c, nil, tt.expectedMsg)
				resp.Message = tt.expectedMsg
			case http.StatusUnauthorized:
				Unauthorized(c, nil, tt.expectedMsg)
				resp.Message = tt.expectedMsg
			case http.StatusForbidden:
				Forbidden(c, tt.expectedMsg)
			case http.StatusNotFound:
				NotFound(c, tt.expectedMsg)
			case http.StatusInternalServerError:
				InternalError(c, tt.expectedMsg)
			case http.StatusTooManyRequests:
				TooManyRequests(c, tt.expectedMsg)
			}

			assert.Equal(t, tt.expectedStatus, w.Code)
			if tt.expectedStatus != http.StatusOK && tt.expectedStatus != http.StatusCreated {
				var jsonResp Response
				err := json.Unmarshal(w.Body.Bytes(), &jsonResp)
				assert.NoError(t, err)
				assert.Equal(t, tt.expectedCode, jsonResp.Code)
			}
		})
	}
}
