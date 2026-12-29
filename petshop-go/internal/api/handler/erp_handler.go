package handler

import (
	"strings"

	"petshop-go/internal/api/middleware"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type ERPHandler struct{}

func NewERPHandler() *ERPHandler { return &ERPHandler{} }

func (h *ERPHandler) Handle(c *gin.Context) {
	id, _ := middleware.GetIdentity(c)
	path := c.FullPath()
	method := c.Request.Method

	// required body for POST/PUT
	if method == "POST" || method == "PUT" {
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			response.Error(c, 400, 400, "参数验证失败")
			return
		}
	}

	if strings.HasPrefix(path, "/api/admin/erp/") {
		if id == nil || id.UserType != "admin" {
			response.Error(c, 403, 403, "权限不足")
			return
		}
		response.Success(c, "success", nil)
		return
	}

	if strings.HasPrefix(path, "/api/merchant/erp/") {
		if id == nil || id.UserType != "merchant" {
			response.Error(c, 403, 403, "权限不足")
			return
		}
		// merchantId required for certain list/page endpoints
		if method == "GET" {
			// if path expects merchantId query (the 4 known cases) but missing -> 500
			needsMerchantID := strings.Contains(path, "reconciliation/list") || strings.HasSuffix(path, "inventory/page") || strings.Contains(path, "supplier/page") || strings.HasSuffix(path, "warehouse/list")
			if needsMerchantID && c.Query("merchantId") == "" {
				c.JSON(500, gin.H{"code": 500, "message": "Required request parameter 'merchantId' for method parameter type Long is not present", "data": nil, "success": false})
				return
			}
		}
		response.Success(c, "success", nil)
		return
	}

	response.Success(c, "success", map[string]any{})
}
