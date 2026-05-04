package errors

import (
	"errors"
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestPredefinedErrors(t *testing.T) {
	assert.NotNil(t, ErrUnauthorized)
	assert.NotNil(t, ErrForbidden)
	assert.NotNil(t, ErrBadRequest)
	assert.NotNil(t, ErrNotFound)
	assert.NotNil(t, ErrInternal)
	assert.NotNil(t, ErrConflict)
}

func TestErrorCodes(t *testing.T) {
	tests := []struct {
		name     string
		err      error
		expected string
	}{
		{name: "ErrUnauthorized", err: ErrUnauthorized, expected: "unauthorized"},
		{name: "ErrForbidden", err: ErrForbidden, expected: "forbidden"},
		{name: "ErrBadRequest", err: ErrBadRequest, expected: "bad request"},
		{name: "ErrNotFound", err: ErrNotFound, expected: "not found"},
		{name: "ErrInternal", err: ErrInternal, expected: "internal server error"},
		{name: "ErrConflict", err: ErrConflict, expected: "conflict"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.NotNil(t, tt.err)
			assert.Equal(t, tt.expected, tt.err.Error())
		})
	}
}

func TestErrorString(t *testing.T) {
	tests := []struct {
		name     string
		err      error
		expected string
	}{
		{name: "ErrUnauthorized", err: ErrUnauthorized, expected: "unauthorized"},
		{name: "ErrForbidden", err: ErrForbidden, expected: "forbidden"},
		{name: "ErrBadRequest", err: ErrBadRequest, expected: "bad request"},
		{name: "ErrNotFound", err: ErrNotFound, expected: "not found"},
		{name: "ErrInternal", err: ErrInternal, expected: "internal server error"},
		{name: "ErrConflict", err: ErrConflict, expected: "conflict"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.Equal(t, tt.expected, tt.err.Error())
		})
	}
}

func TestErrorTypesAreDistinct(t *testing.T) {
	errs := []error{
		ErrUnauthorized,
		ErrForbidden,
		ErrBadRequest,
		ErrNotFound,
		ErrInternal,
		ErrConflict,
	}

	for i := range errs {
		for j := range errs {
			if i != j {
				assert.False(t, errors.Is(errs[i], errs[j]), "errs[%d] should not equal errs[%d]", i, j)
			}
		}
	}
}

func TestErrorIs(t *testing.T) {
	assert.True(t, errors.Is(ErrUnauthorized, ErrUnauthorized))
	assert.True(t, errors.Is(ErrForbidden, ErrForbidden))
	assert.True(t, errors.Is(ErrBadRequest, ErrBadRequest))
	assert.True(t, errors.Is(ErrNotFound, ErrNotFound))
	assert.True(t, errors.Is(ErrInternal, ErrInternal))
	assert.True(t, errors.Is(ErrConflict, ErrConflict))
}

func TestErrorAs(t *testing.T) {
	var err error
	err = ErrNotFound
	assert.True(t, errors.As(err, &err))
}

func TestErrorImplements(t *testing.T) {
	var err error = ErrUnauthorized
	assert.Implements(t, (*error)(nil), err)
}
