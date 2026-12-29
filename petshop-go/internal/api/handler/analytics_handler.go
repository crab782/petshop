package handler

import (
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type AnalyticsHandler struct{}

func NewAnalyticsHandler() *AnalyticsHandler { return &AnalyticsHandler{} }

var analyticsRequiresBody = map[string]bool{
	"/api/tracking/funnels/:id/steps":     true,
	"/api/tracking/events/click":          true,
	"/api/tracking/events/page-view":      true,
	"/api/tracking/events/search":         true,
	"/api/tracking/events":                true,
	"/api/tracking/events/batch":          true,
	"/api/analytics/charts/batch":         true,
	"/api/analytics/predictions/train":    true,
	"/api/analytics/reports/:id/schedule": true,
	"/api/analytics/refresh/daily":        true,
	"/api/v1/segments/:id/refresh":        true,
	"/api/v1/segments/:id/users":          true,
}

func (h *AnalyticsHandler) Handle(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method

	if (method == "POST" || method == "PUT") && analyticsRequiresBody[path] {
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			c.JSON(500, gin.H{"code": 500, "message": "Required request parameter", "data": nil, "success": false})
			return
		}
	}

	response.Success(c, "success", map[string]any{})
}
