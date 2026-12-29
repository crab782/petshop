package handler

import (
	"strings"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type IntegrationHandler struct{}

func NewIntegrationHandler() *IntegrationHandler { return &IntegrationHandler{} }

func (h *IntegrationHandler) Handle(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method

	// missing required params -> 500
	if method == "GET" && (strings.HasSuffix(path, "/map/places") || strings.HasSuffix(path, "/map/geocoding")) {
		if c.Query("query") == "" && c.Query("address") == "" {
			c.JSON(500, gin.H{"code": 500, "message": "Required request parameter", "data": nil, "success": false})
			return
		}
	}
	if method == "POST" && strings.HasSuffix(path, "/payment/close") {
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			c.JSON(500, gin.H{"code": 500, "message": "Required request parameter", "data": nil, "success": false})
			return
		}
	}

	// success cases
	switch {
	case path == "/api/map/provider-status":
		response.Success(c, "success", nil)
	case path == "/api/integration/tool/available":
		response.Success(c, "success", []any{})
	case path == "/api/integration/tool/status/http":
		response.Success(c, "success", true)
	case path == "/api/integration/tool/config/http":
		response.Success(c, "success", map[string]any{})
	case path == "/api/logistics/providers":
		response.Success(c, "success", []any{})
	case path == "/api/logistics/health":
		response.Success(c, "success", []any{})
	case path == "/api/payment/methods":
		response.Success(c, "success", []any{})
	case path == "/api/map/route":
		response.Success(c, "success", map[string]any{})
	default:
		response.Success(c, "success", nil)
	}
}
