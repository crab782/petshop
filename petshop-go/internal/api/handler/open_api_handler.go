package handler

import (
	"strings"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type OpenAPIHandler struct{}

func NewOpenAPIHandler() *OpenAPIHandler { return &OpenAPIHandler{} }

func (h *OpenAPIHandler) Handle(c *gin.Context) {
	path := c.FullPath()
	if strings.HasSuffix(path, "/sdk/latest") {
		c.JSON(404, gin.H{"code": 404, "message": "not found", "data": nil, "success": false})
		return
	}
	response.Success(c, "success", map[string]any{})
}
