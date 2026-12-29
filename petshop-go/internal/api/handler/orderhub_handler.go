package handler

import (
	"strconv"

	"petshop-go/internal/model"
	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type OrderHubHandler struct {
	svc *service.OrderHubService
}

func NewOrderHubHandler(svc ...*service.OrderHubService) *OrderHubHandler {
	h := &OrderHubHandler{}
	if len(svc) > 0 {
		h.svc = svc[0]
	}
	return h
}

func (h *OrderHubHandler) notImplemented(c *gin.Context) {
	response.Error(c, 501, 501, "not implemented")
}

func (h *OrderHubHandler) Account(c *gin.Context) {
	if h.svc == nil {
		h.notImplemented(c)
		return
	}
	orderID, _ := strconv.ParseUint(c.Param("orderId"), 10, 64)
	if orderID == 0 {
		if v := c.Query("orderId"); v != "" {
			orderID, _ = strconv.ParseUint(v, 10, 64)
		}
	}
	acc, err := h.svc.GetAccount(c.Request.Context(), uint(orderID))
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "success", acc)
}

func (h *OrderHubHandler) Transactions(c *gin.Context) {
	if h.svc == nil {
		h.notImplemented(c)
		return
	}
	merchantID := uint(0)
	if v := c.Query("merchantId"); v != "" {
		n, _ := strconv.ParseUint(v, 10, 64)
		merchantID = uint(n)
	}
	list, err := h.svc.ListTransactions(c.Request.Context(), merchantID)
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "success", list)
}

func (h *OrderHubHandler) CreateAccount(c *gin.Context) {
	if h.svc == nil {
		h.notImplemented(c)
		return
	}
	var a model.EscrowAccount
	if err := c.ShouldBindJSON(&a); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	if err := h.svc.CreateAccount(c.Request.Context(), &a); err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "account created", a)
}

func (h *OrderHubHandler) UpdateAccount(c *gin.Context) {
	if h.svc == nil {
		h.notImplemented(c)
		return
	}
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	var a model.EscrowAccount
	if err := c.ShouldBindJSON(&a); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	a.ID = uint(id)
	if err := h.svc.UpdateAccount(c.Request.Context(), &a); err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "account updated", a)
}

func (h *OrderHubHandler) ConfirmReceipt(c *gin.Context)    { h.notImplemented(c) }
func (h *OrderHubHandler) ConfirmCompletion(c *gin.Context) { h.notImplemented(c) }
func (h *OrderHubHandler) ConfirmDelivery(c *gin.Context)    { h.notImplemented(c) }
func (h *OrderHubHandler) AccountStats(c *gin.Context)      { h.notImplemented(c) }
