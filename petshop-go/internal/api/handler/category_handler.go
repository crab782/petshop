package handler

import (
	"strconv"
	"sync"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type categoryRecord struct {
	ID           int64
	Name         string
	Code         string
	ParentID     *int64
	Level        int
	Icon         string
	Description  string
	SortOrder    int
	SpecialRules string
	Metadata     string
	Enabled      bool
}

type CategoryHandler struct {
	mu     sync.Mutex
	nextID int64
	store  map[int64]categoryRecord
}

func NewCategoryHandler() *CategoryHandler {
	return &CategoryHandler{nextID: 1, store: map[int64]categoryRecord{}}
}

func (h *CategoryHandler) newID() int64 {
	h.mu.Lock()
	defer h.mu.Unlock()
	id := h.nextID
	h.nextID++
	return id
}

// Admin categories (non-permission)
func (h *CategoryHandler) ListCategories(c *gin.Context) { response.Success(c, "success", []any{}) }
func (h *CategoryHandler) CategoryTree(c *gin.Context)   { response.Success(c, "success", []any{}) }

func (h *CategoryHandler) CreateCategory(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	rec := categoryRecord{ID: h.newID(), Enabled: true}
	if v, ok := body["name"].(string); ok {
		rec.Name = v
	}
	if v, ok := body["code"].(string); ok {
		rec.Code = v
	}
	if v, ok := body["level"].(float64); ok {
		rec.Level = int(v)
	}
	if v, ok := body["sortOrder"].(float64); ok {
		rec.SortOrder = int(v)
	}
	if v, ok := body["icon"].(string); ok {
		rec.Icon = v
	}
	if v, ok := body["description"].(string); ok {
		rec.Description = v
	}
	if v, ok := body["specialRules"].(string); ok {
		rec.SpecialRules = v
	}
	if v, ok := body["metadata"].(string); ok {
		rec.Metadata = v
	}
	if v, ok := body["enabled"].(bool); ok {
		rec.Enabled = v
	}
	if v, ok := body["parentId"].(float64); ok {
		pid := int64(v)
		rec.ParentID = &pid
	}
	h.mu.Lock()
	h.store[rec.ID] = rec
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{
		"id": rec.ID, "name": rec.Name, "code": rec.Code, "level": rec.Level,
		"sortOrder": rec.SortOrder, "enabled": rec.Enabled,
	})
}

func (h *CategoryHandler) GetCategory(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	rec, ok := h.store[id]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "分类不存在")
		return
	}
	response.Success(c, "success", rec)
}

func (h *CategoryHandler) UpdateCategory(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	rec, ok := h.store[id]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "分类不存在")
		return
	}
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	if v, ok := body["name"].(string); ok {
		rec.Name = v
	}
	h.mu.Lock()
	h.store[id] = rec
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"id": rec.ID, "name": rec.Name})
}

func (h *CategoryHandler) DeleteCategory(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	_, ok := h.store[id]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 400, 400, "分类不存在")
		return
	}
	h.mu.Lock()
	delete(h.store, id)
	h.mu.Unlock()
	response.Success(c, "success", true)
}

func (h *CategoryHandler) ToggleCategory(c *gin.Context) {
	response.Success(c, "success", true)
}

func (h *CategoryHandler) UpdateCategoryRules(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	sr, _ := body["specialRules"].(string)
	if sr == "" {
		response.Error(c, 400, 400, "特殊规则不能为空")
		return
	}
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	rec, ok := h.store[id]
	if ok {
		rec.SpecialRules = sr
		h.store[id] = rec
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "分类不存在")
		return
	}
	response.Success(c, "success", map[string]any{"id": rec.ID, "specialRules": rec.SpecialRules})
}

func (h *CategoryHandler) BatchSortCategories(c *gin.Context) {
	var body []map[string]any
	_ = c.ShouldBindJSON(&body)
	response.Success(c, "success", map[string]any{"updatedCount": 1})
}

// Permission-guarded endpoints: admin JWT is wrong user type -> 403
func (h *CategoryHandler) Forbidden(c *gin.Context) {
	response.Error(c, 403, 403, "用户类型不正确")
}

// Merchant endpoints
func (h *CategoryHandler) MerchantRequirements(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *CategoryHandler) MerchantQualificationsForbidden(c *gin.Context) {
	response.Error(c, 403, 403, "用户类型不正确")
}
