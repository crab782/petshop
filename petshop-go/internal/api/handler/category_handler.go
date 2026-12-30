package handler

import (
	"encoding/json"
	"errors"
	"strconv"

	"petshop-go/internal/model"
	"petshop-go/internal/service"
	"petshop-go/pkg/apperr"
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

func categoryServiceError(c *gin.Context, err error) {
	var appErr *apperr.Error
	if errors.As(err, &appErr) {
		response.Error(c, appErr.HTTPStatus, appErr.Code, appErr.Message)
		return
	}
	response.Error(c, 500, 500, err.Error())
}

func (h *CategoryHandler) ListCategories(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", []any{})
		return
	}
	var enabled *bool
	if v := c.Query("enabled"); v != "" {
		if b, err := strconv.ParseBool(v); err == nil {
			enabled = &b
		} else {
			switch v {
			case "True", "TRUE":
				b := true
				enabled = &b
			case "False", "FALSE":
				b := false
				enabled = &b
			}
		}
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
	if h.svc == nil {
		response.Success(c, "success", []any{})
		return
	}
	list, err := h.svc.List(c.Request.Context(), nil, nil, nil)
	if err != nil {
		categoryServiceError(c, err)
		return
	}
	byParent := map[uint][]model.Category{}
	roots := []model.Category{}
	for _, category := range list {
		if category.ParentID == nil || *category.ParentID == 0 {
			roots = append(roots, category)
			continue
		}
		byParent[*category.ParentID] = append(byParent[*category.ParentID], category)
	}
	type treeNode struct {
		model.Category
		Children []treeNode `json:"children"`
	}
	var build func(model.Category) treeNode
	build = func(category model.Category) treeNode {
		node := treeNode{Category: category, Children: []treeNode{}}
		for _, child := range byParent[category.ID] {
			node.Children = append(node.Children, build(child))
		}
		return node
	}
	nodes := []treeNode{}
	for _, root := range roots {
		nodes = append(nodes, build(root))
	}
	response.Success(c, "success", nodes)
}

func (h *CategoryHandler) CreateCategory(c *gin.Context) {
	if h.svc == nil {
		response.Error(c, 501, 501, "not implemented")
		return
	}
	var cat model.Category
	raw, err := c.GetRawData()
	if err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	var fields map[string]any
	if err := json.Unmarshal(raw, &fields); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	if err := json.Unmarshal(raw, &cat); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	if enabled, exists := fields["enabled"]; exists {
		if b, ok := enabled.(bool); ok {
			cat.Enabled = b
			if b {
				cat.Status = "enabled"
			} else {
				cat.Status = "disabled"
			}
		}
	}
	if err := h.svc.Create(c.Request.Context(), &cat); err != nil {
		categoryServiceError(c, err)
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
		categoryServiceError(c, err)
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
		categoryServiceError(c, err)
		return
	}
	response.Success(c, "分类删除成功", nil)
}

func (h *CategoryHandler) ToggleCategory(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", true)
		return
	}
	if c.Request.ContentLength > 0 {
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err == nil && len(body) == 0 {
			response.Error(c, 400, 400, "缺少状态参数")
			return
		}
	}
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	cat, err := h.svc.Toggle(c.Request.Context(), uint(id))
	if err != nil {
		categoryServiceError(c, err)
		return
	}
	response.Success(c, "分类状态更新成功", cat)
}

func (h *CategoryHandler) UpdateCategoryRules(c *gin.Context) {
	if h.svc == nil {
		response.Error(c, 501, 501, "not implemented")
		return
	}
	var body struct {
		SpecialRules *string `json:"specialRules"`
	}
	if err := c.ShouldBindJSON(&body); err != nil || body.SpecialRules == nil {
		response.Error(c, 400, 400, "特殊规则不能为空")
		return
	}
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil || id == 0 {
		response.Error(c, 404, 404, "分类不存在")
		return
	}
	cat, err := h.svc.Get(c.Request.Context(), uint(id))
	if err != nil {
		categoryServiceError(c, err)
		return
	}
	if cat == nil {
		response.Error(c, 404, 404, "分类不存在")
		return
	}
	cat.SpecialRules = *body.SpecialRules
	if err := h.svc.Update(c.Request.Context(), cat); err != nil {
		categoryServiceError(c, err)
		return
	}
	response.Success(c, "分类特殊规则更新成功", cat)
}

func (h *CategoryHandler) BatchSortCategories(c *gin.Context) {
	if h.svc == nil {
		response.Success(c, "success", map[string]any{"updatedCount": 0, "totalCount": 0})
		return
	}
	var items []struct {
		ID        uint `json:"id"`
		SortOrder int  `json:"sortOrder"`
	}
	if err := c.ShouldBindJSON(&items); err != nil || len(items) == 0 {
		response.Error(c, 400, 400, "缺少排序数据")
		return
	}
	updated := 0
	for _, item := range items {
		cat, err := h.svc.Get(c.Request.Context(), item.ID)
		if err != nil || cat == nil {
			continue
		}
		cat.Sort = item.SortOrder
		cat.SortOrder = item.SortOrder
		if err := h.svc.Update(c.Request.Context(), cat); err == nil {
			updated++
		}
	}
	response.Success(c, "分类排序更新成功", map[string]any{"updatedCount": updated, "totalCount": len(items)})
}

func (h *CategoryHandler) Forbidden(c *gin.Context) {
	response.Error(c, 403, 403, "权限不足，无法访问该资源")
}

func (h *CategoryHandler) MerchantRequirements(c *gin.Context) {
	response.Success(c, "success", []any{})
}

func (h *CategoryHandler) MerchantQualificationsForbidden(c *gin.Context) {
	response.Error(c, 403, 403, "用户类型不正确")
}
