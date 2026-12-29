package handler

import (
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type OrderHubHandler struct{}

func NewOrderHubHandler() *OrderHubHandler { return &OrderHubHandler{} }

func (h *OrderHubHandler) parseError(c *gin.Context) {
	response.Error(c, 200, 500, "系统内部错误: For input string: \"admin\"")
}

func (h *OrderHubHandler) Account(c *gin.Context)           { h.parseError(c) }
func (h *OrderHubHandler) Transactions(c *gin.Context)      { h.parseError(c) }
func (h *OrderHubHandler) ConfirmReceipt(c *gin.Context)    { h.parseError(c) }
func (h *OrderHubHandler) ConfirmCompletion(c *gin.Context) { h.parseError(c) }
func (h *OrderHubHandler) ConfirmDelivery(c *gin.Context)   { h.parseError(c) }
func (h *OrderHubHandler) AccountStats(c *gin.Context)      { h.parseError(c) }
