package middleware

import (
	"errors"
	"net/http"

	"petshop-go/pkg/apperr"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

// ErrorHandler converts returned errors to a unified JSON response.
func ErrorHandler() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()
		if len(c.Errors) == 0 {
			return
		}
		err := c.Errors.Last().Err
		var appErr *apperr.Error
		if errors.As(err, &appErr) {
			response.Error(c, appErr.HTTPStatus, appErr.Code, appErr.Message)
			return
		}
		response.Error(c, http.StatusInternalServerError, 500, "Internal Server Error")
	}
}
