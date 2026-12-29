package handler

import (
	"strconv"

	"petshop-go/internal/model"
	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type CategoryHandler struct {
	svc *service.CategoryService
}

func NewCategoryHandler(svc ...*service.CategoryService) *CategoryHandler {
	h := &CategoryHandler{}
	if len(svc) > 0 {
		h.svc = svc[0]
	}
	return h
}

func (h *CategoryHandler) ListCategories(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", []any{})
		return
	}
	var enabled *bool
	if v := c.Query("enabled"); v != "" {
		b := v == "true"
		enabled = &b
	}
	var level *int
	if v := c.Query("level"); v != "" {
		if n, _ := strconv.Atoi(v); n > 0 {
			level = &n
		}
	}
	var parentID *uint
	if v := c.Query("parentId"); v != "" {
		if n, _ := strconv.ParseUint(v, 10, 64); n > 0 {
			id := uint(n)
			parentID = &id
		}
	}
	list, err := h.svc.List(c.Request.Context(), enabled, level, parentID)
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "success", list)
}

func (h *CategoryHandler) CategoryTree(c *gin.Context) {
	h.ListCategories(c)
}

func (h *CategoryHandler) CreateCategory(c *gin.Context) {
	if h.svc == nil {
		response.Error(c, 501, 501, "not implemented")
		return
	}
	var cat model.Category
	if err := c.ShouldBindJSON(&cat); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	if err := h.svc.Create(c.Request.Context(), &cat); err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "分类创建成功", cat)
}

func (h *CategoryHandler) GetCategory(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", nil)
		return
	}
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	cat, err := h.svc.Get(c.Request.Context(), uint(id))
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	if cat == nil {
		response.Error(c, 404, 404, "分类不存在")
		return
	}
	response.Success(c, "success", cat)
}

func (h *CategoryHandler) UpdateCategory(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", true)
		return
	}
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	var cat model.Category
	if err := c.ShouldBindJSON(&cat); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	cat.ID = uint(id)
	if err := h.svc.Update(c.Request.Context(), &cat); err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "分类更新成功", cat)
}

func (h *CategoryHandler) DeleteCategory(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", true)
		return
	}
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	if err := h.svc.Delete(c.Request.Context(), uint(id)); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	response.Success(c, "分类删除成功", nil)
}

func (h *CategoryHandler) ToggleCategory(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", true)
		return
	}
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	cat, err := h.svc.Toggle(c.Request.Context(), uint(id))
	if err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	response.Success(c, "分类状态更新成功", cat)
}

func (h *CategoryHandler) UpdateCategoryRules(c *gin.Context) {
	response.Success(c, "success", true)
}

func (h *CategoryHandler) BatchSortCategories(c *gin.Context) {
	response.Success(c, "success", map[string]any{"updatedCount": 0, "totalCount": 0})
}

func (h *CategoryHandler) Forbidden(c *gin.Context) {
	response.Error(c, 403, 403, "forbidden")
}

func (h *CategoryHandler) MerchantRequirements(c *gin.Context) {
	response.Success(c, "success", []any{})
}

func (h *CategoryHandler) MerchantQualificationsForbidden(c *gin.Context) {
	response.Error(c, 403, 403, "forbidden")
}