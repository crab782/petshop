package handler

import (
	"petshop-go/internal/api/middleware"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type FinanceHandler struct{}

func NewFinanceHandler() *FinanceHandler { return &FinanceHandler{} }

func (h *FinanceHandler) Generic(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}

func (h *FinanceHandler) CreditMyScore(c *gin.Context) {
	response.Error(c, 200, 401, "未登录")
}

func (h *FinanceHandler) CollectionStatistics(c *gin.Context) {
	id, ok := middleware.GetIdentity(c)
	if !ok || id.UserType != "admin" {
		response.Error(c, 403, 403, "权限不足")
		return
	}
	response.Success(c, "success", map[string]any{})
}

func (h *FinanceHandler) Overview(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}
