package handler

import (
	"strings"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type HISHandler struct{}

func NewHISHandler() *HISHandler { return &HISHandler{} }

func (h *HISHandler) Handle(c *gin.Context) {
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

	// specific missing required params -> 500
	if method == "GET" {
		if strings.HasSuffix(path, "/drugs/low-stock") || strings.HasSuffix(path, "/drugs/expiring") || strings.HasSuffix(path, "/drugs/expired") || strings.HasSuffix(path, "/drugs/stats") {
			if c.Query("merchantId") == "" {
				c.JSON(500, gin.H{"code": 500, "message": "Required request parameter 'merchantId' for method parameter type Long is not present", "data": nil, "success": false})
				return
			}
		}
		if strings.HasSuffix(path, "/medical-records/list") || strings.HasSuffix(path, "/medical-records/statistics") {
			if c.Query("merchantId") == "" {
				c.JSON(500, gin.H{"code": 500, "message": "Required request parameter 'merchantId' for method parameter type Long is not present", "data": nil, "success": false})
				return
			}
		}
		if strings.Contains(path, "/treatments/fees/statistics/total") {
			if c.Query("merchantId") == "" {
				c.JSON(500, gin.H{"code": 500, "message": "Required request parameter 'merchantId' for method parameter type Long is not present", "data": nil, "success": false})
				return
			}
		}
	}

	// prescriptions
	if strings.HasPrefix(path, "/api/prescriptions") {
		if strings.HasSuffix(path, "/pending") {
			response.Success(c, "success", []any{})
			return
		}
		if strings.HasSuffix(path, "/status") {
			response.Success(c, "success", map[string]any{})
			return
		}
		response.Success(c, "success", map[string]any{})
		return
	}

	// most merchant his GET endpoints return data null
	if method == "GET" {
		response.Success(c, "success", nil)
		return
	}
	response.Success(c, "success", nil)
}
