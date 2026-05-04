package handlers

import (
	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type SearchHandler struct {
	searchService *service.SearchService
}

func NewSearchHandler(searchService *service.SearchService) *SearchHandler {
	return &SearchHandler{searchService: searchService}
}

func (h *SearchHandler) RegisterRoutes(r *gin.RouterGroup) {
	r.GET("/search/suggestions", h.GetSearchSuggestions)
	r.GET("/search/hot-keywords", h.GetHotKeywords)
}

// @Summary 获取搜索建议
// @Description 根据关键词获取搜索建议
// @Tags Search
// @Accept json
// @Produce json
// @Param keyword query string true "搜索关键词"
// @Success 200 {object} response.SearchSuggestionResponse
// @Router /api/search/suggestions [get]
func (h *SearchHandler) GetSearchSuggestions(c *gin.Context) {
	keyword := c.Query("keyword")
	if keyword == "" {
		response.BadRequest(c, nil, "Keyword is required")
		return
	}

	result, err := h.searchService.GetSearchSuggestions(c.Request.Context(), keyword)
	if err != nil {
		response.InternalError(c, "Failed to get search suggestions")
		return
	}
	response.Success(c, result)
}

// @Summary 获取热门关键词
// @Description 获取热门搜索关键词(使用缓存)
// @Tags Search
// @Accept json
// @Produce json
// @Success 200 {object} response.HotKeywordsResponse
// @Router /api/search/hot-keywords [get]
func (h *SearchHandler) GetHotKeywords(c *gin.Context) {
	result, err := h.searchService.GetHotKeywords(c.Request.Context())
	if err != nil {
		response.InternalError(c, "Failed to get hot keywords")
		return
	}
	response.Success(c, result)
}
