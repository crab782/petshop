package handler

import (
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type CurrencyHandler struct{}

func NewCurrencyHandler() *CurrencyHandler { return &CurrencyHandler{} }

func (h *CurrencyHandler) Handle(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}
