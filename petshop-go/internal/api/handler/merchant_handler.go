package handler

import (
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type MerchantHandler struct{}

func NewMerchantHandler() *MerchantHandler { return &MerchantHandler{} }

func (h *MerchantHandler) Generic(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}
