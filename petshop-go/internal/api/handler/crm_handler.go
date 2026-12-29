package handler

import (
	"petshop-go/internal/api/middleware"
	"petshop-go/pkg/response"
	"strings"

	"github.com/gin-gonic/gin"
)

type CRMHandler struct{}

func NewCRMHandler() *CRMHandler { return &CRMHandler{} }

var crmDataNone = map[string]bool{
	"/api/admin/crm/members/benefits":       true,
	"/api/admin/crm/members/levels":         true,
	"/api/admin/crm/members/statistics":     true,
	"/api/admin/crm/reputation/incentives":  true,
	"/api/merchant/crm/customers":           true,
	"/api/merchant/crm/service/requests":    true,
	"/api/merchant/crm/service/surveys":     true,
	"/api/merchant/crm/marketing/campaigns": true,
}

var crmDataList = map[string]bool{
	"/api/admin/crm/service/scripts/active":          true,
	"/api/admin/crm/service/agents/active":           true,
	"/api/admin/crm/service/agents/available":        true,
	"/api/admin/satisfaction-survey/platform/active": true,
}

var crmDataDictRecords = map[string]bool{
	"/api/admin/satisfaction-survey/platform": true,
}

func (h *CRMHandler) Handle(c *gin.Context) {
	id, _ := middleware.GetIdentity(c)
	path := c.FullPath()
	method := c.Request.Method

	// missing required params for POST/PUT with empty body
	if method == "POST" || method == "PUT" {
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			response.Error(c, 400, 400, "参数验证失败")
			return
		}
	}

	// merchant endpoints
	if strings.HasPrefix(path, "/api/merchant/crm/") {
		if id == nil || id.UserType != "merchant" {
			response.Error(c, 403, 403, "权限不足")
			return
		}
		// success
		if crmDataNone[path] {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", map[string]any{})
		return
	}

	// admin endpoints: data shape
	var data any = map[string]any{}
	if crmDataNone[path] {
		data = nil
	} else if crmDataList[path] {
		data = []any{}
	} else if crmDataDictRecords[path] {
		data = map[string]any{"records": []any{}}
	}
	// specific dict endpoints already default dict
	if path == "/api/admin/satisfaction-survey/platform" {
		data = map[string]any{"records": []any{}}
	}
	response.Success(c, "success", data)
}
