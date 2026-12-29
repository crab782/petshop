package response

import (
	"errors"
	"net/http"

	"petshop-go/pkg/apperr"

	"github.com/gin-gonic/gin"
)

// Envelope matches Java ApiResponse: {code, message, data, success}.
// `success` comes from Java's isSuccess() getter (code == 200).
type Envelope struct {
	Code    int    `json:"code"`
	Message string `json:"message"`
	Data    any    `json:"data"`
	Success bool   `json:"success"`
}

func Success(c *gin.Context, message string, data any) {
	c.JSON(http.StatusOK, Envelope{Code: 200, Message: message, Data: data, Success: true})
}

// Created returns HTTP 201 with envelope code 200, as Java controllers do.
func Created(c *gin.Context, message string, data any) {
	c.JSON(http.StatusCreated, Envelope{Code: 200, Message: message, Data: data, Success: true})
}

func Error(c *gin.Context, status int, code int, message string) {
	c.JSON(status, Envelope{Code: code, Message: message, Data: nil, Success: code == 200})
}

// FromError writes an apperr.Error with its status/code, other errors as 500.
func FromError(c *gin.Context, err error) {
	var appErr *apperr.Error
	if errors.As(err, &appErr) {
		Error(c, appErr.HTTPStatus, appErr.Code, appErr.Message)
		return
	}
	Error(c, http.StatusInternalServerError, 500, err.Error())
}
