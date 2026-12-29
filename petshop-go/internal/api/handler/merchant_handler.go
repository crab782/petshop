package handler

import (
	"strconv"

	"petshop-go/internal/model"
	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type MerchantHandler struct {
	svc *service.MerchantService
}

func NewMerchantHandler(svc ...*service.MerchantService) *MerchantHandler {
	h := &MerchantHandler{}
	if len(svc) > 0 {
		h.svc = svc[0]
	}
	return h
}

func (h *MerchantHandler) Generic(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}

func (h *MerchantHandler) ListMerchants(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", []any{})
		return
	}
	list, err := h.svc.List(c.Request.Context())
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "success", list)
}

func (h *MerchantHandler) GetMerchant(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", nil)
		return
	}
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	m, err := h.svc.Get(c.Request.Context(), uint(id))
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	if m == nil {
		response.Error(c, 404, 404, "merchant not found")
		return
	}
	response.Success(c, "success", m)
}

func (h *MerchantHandler) CreateMerchant(c *gin.Context) {
	if h.svc == nil {
		response.Error(c, 501, 501, "not implemented")
		return
	}
	var m model.Merchant
	if err := c.ShouldBindJSON(&m); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	if err := h.svc.Create(c.Request.Context(), &m); err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "merchant created", m)
}

func (h *MerchantHandler) UpdateMerchant(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", true)
		return
	}
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	var m model.Merchant
	if err := c.ShouldBindJSON(&m); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	m.ID = uint(id)
	if err := h.svc.Update(c.Request.Context(), &m); err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "merchant updated", m)
}

func (h *MerchantHandler) DeleteMerchant(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", true)
		return
	}
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	if err := h.svc.Delete(c.Request.Context(), uint(id)); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	response.Success(c, "merchant deleted", nil)
}
