package handlers

import (
	"strconv"

	responseDTO "petshop-go/internal/api/dto/response"
	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type PublicHandler struct {
	publicService *service.PublicService
}

func NewPublicHandler(publicService *service.PublicService) *PublicHandler {
	return &PublicHandler{publicService: publicService}
}

func (h *PublicHandler) RegisterRoutes(r *gin.RouterGroup) {
	public := r.Group("/public")
	{
		public.GET("/services", h.GetAllServices)
		public.GET("/services/:id", h.GetServiceDetail)
		public.GET("/merchants", h.GetAllMerchants)
		public.GET("/merchants/:id", h.GetMerchantDetail)
	}

	r.GET("/services", h.GetServices)
	r.GET("/services/:id", h.GetServiceByID)
	r.GET("/services/search", h.SearchServices)
	r.GET("/services/recommended", h.GetRecommendedServices)

	r.GET("/products", h.GetProducts)
	r.GET("/products/:id", h.GetProductByID)
	r.GET("/products/search", h.SearchProducts)
	r.GET("/products/:id/reviews", h.GetProductReviews)

	r.GET("/merchants", h.GetMerchants)
	r.GET("/merchants/search", h.SearchMerchants)
	r.GET("/merchant/:id", h.GetMerchantDetailByID)
	r.GET("/merchant/:id/services", h.GetMerchantServicesByID)
	r.GET("/merchant/:id/products", h.GetMerchantProductsByID)
	r.GET("/merchant/:id/reviews", h.GetMerchantReviewsByID)
	r.GET("/merchant/:id/available-slots", h.GetAvailableSlotsByID)

	r.GET("/announcements", h.GetAnnouncements)
	r.GET("/announcements/:id", h.GetAnnouncementByID)
}

// @Summary 获取所有服务(公开)
// @Description 获取所有服务列表(公开接口,无需认证)
// @Tags Public
// @Accept json
// @Produce json
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.ServiceListResponse
// @Router /api/public/services [get]
func (h *PublicHandler) GetAllServices(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.GetAllServices(c.Request.Context(), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get services")
		return
	}
	response.Success(c, result)
}

// @Summary 获取服务详情(公开)
// @Description 获取指定服务详情(公开接口,无需认证)
// @Tags Public
// @Accept json
// @Produce json
// @Param id path int true "服务ID"
// @Success 200 {object} response.ServiceDetailResponse
// @Router /api/public/services/{id} [get]
func (h *PublicHandler) GetServiceDetail(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid service ID")
		return
	}

	result, err := h.publicService.GetServiceByID(c.Request.Context(), uint(id))
	if err != nil {
		response.NotFound(c, "Service not found")
		return
	}
	response.Success(c, result)
}

// @Summary 获取服务列表
// @Description 获取服务列表
// @Tags Services
// @Accept json
// @Produce json
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.ServiceListResponse
// @Router /api/services [get]
func (h *PublicHandler) GetServices(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.GetAllServices(c.Request.Context(), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get services")
		return
	}
	response.Success(c, result)
}

// @Summary 获取服务详情
// @Description 获取指定服务详情
// @Tags Services
// @Accept json
// @Produce json
// @Param id path int true "服务ID"
// @Success 200 {object} response.ServiceDetailResponse
// @Router /api/services/{id} [get]
func (h *PublicHandler) GetServiceByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid service ID")
		return
	}

	result, err := h.publicService.GetServiceByID(c.Request.Context(), uint(id))
	if err != nil {
		response.NotFound(c, "Service not found")
		return
	}
	response.Success(c, result)
}

// @Summary 搜索服务
// @Description 根据关键词搜索服务
// @Tags Services
// @Accept json
// @Produce json
// @Param keyword query string false "搜索关键词"
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.ServiceListResponse
// @Router /api/services/search [get]
func (h *PublicHandler) SearchServices(c *gin.Context) {
	keyword := c.Query("keyword")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.SearchServices(c.Request.Context(), keyword, page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to search services")
		return
	}
	response.Success(c, result)
}

// @Summary 获取推荐服务
// @Description 获取推荐服务列表
// @Tags Services
// @Accept json
// @Produce json
// @Param limit query int false "返回数量" default(10)
// @Success 200 {object} response.RecommendedServiceResponse
// @Router /api/services/recommended [get]
func (h *PublicHandler) GetRecommendedServices(c *gin.Context) {
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	result, err := h.publicService.GetRecommendedServices(c.Request.Context(), limit)
	if err != nil {
		response.InternalError(c, "Failed to get recommended services")
		return
	}
	response.Success(c, result)
}

// @Summary 获取产品列表
// @Description 获取产品列表
// @Tags Products
// @Accept json
// @Produce json
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.ProductListResponse
// @Router /api/products [get]
func (h *PublicHandler) GetProducts(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.GetProducts(c.Request.Context(), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get products")
		return
	}
	response.Success(c, result)
}

// @Summary 获取产品详情
// @Description 获取指定产品详情
// @Tags Products
// @Accept json
// @Produce json
// @Param id path int true "产品ID"
// @Success 200 {object} response.ProductDetailResponse
// @Router /api/products/{id} [get]
func (h *PublicHandler) GetProductByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid product ID")
		return
	}

	result, err := h.publicService.GetProductByID(c.Request.Context(), uint(id))
	if err != nil {
		response.NotFound(c, "Product not found")
		return
	}
	response.Success(c, result)
}

// @Summary 搜索产品
// @Description 根据关键词搜索产品
// @Tags Products
// @Accept json
// @Produce json
// @Param keyword query string false "搜索关键词"
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.ProductListResponse
// @Router /api/products/search [get]
func (h *PublicHandler) SearchProducts(c *gin.Context) {
	keyword := c.Query("keyword")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.SearchProducts(c.Request.Context(), keyword, page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to search products")
		return
	}
	response.Success(c, result)
}

// @Summary 获取产品评价
// @Description 获取指定产品的评价列表
// @Tags Products
// @Accept json
// @Produce json
// @Param id path int true "产品ID"
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.ProductReviewResponse
// @Router /api/products/{id}/reviews [get]
func (h *PublicHandler) GetProductReviews(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid product ID")
		return
	}
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.GetProductReviews(c.Request.Context(), uint(id), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get product reviews")
		return
	}
	response.Success(c, result)
}

// @Summary 获取所有商家(公开)
// @Description 获取所有商家列表(公开接口,无需认证)
// @Tags Public
// @Accept json
// @Produce json
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.MerchantListResponse
// @Router /api/public/merchants [get]
func (h *PublicHandler) GetAllMerchants(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.GetAllMerchants(c.Request.Context(), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get merchants")
		return
	}
	response.Success(c, result)
}

// @Summary 获取商家详情(公开)
// @Description 获取指定商家详情(公开接口,无需认证)
// @Tags Public
// @Accept json
// @Produce json
// @Param id path int true "商家ID"
// @Success 200 {object} response.MerchantDetailResponse
// @Router /api/public/merchants/{id} [get]
func (h *PublicHandler) GetMerchantDetail(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid merchant ID")
		return
	}

	result, err := h.publicService.GetMerchantByID(c.Request.Context(), uint(id))
	if err != nil {
		response.NotFound(c, "Merchant not found")
		return
	}
	response.Success(c, result)
}

// @Summary 获取商家列表
// @Description 获取商家列表
// @Tags Merchants
// @Accept json
// @Produce json
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.MerchantListResponse
// @Router /api/merchants [get]
func (h *PublicHandler) GetMerchants(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.GetAllMerchants(c.Request.Context(), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get merchants")
		return
	}
	response.Success(c, result)
}

// @Summary 搜索商家
// @Description 根据关键词搜索商家
// @Tags Merchants
// @Accept json
// @Produce json
// @Param keyword query string false "搜索关键词"
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.MerchantListResponse
// @Router /api/merchants/search [get]
func (h *PublicHandler) SearchMerchants(c *gin.Context) {
	keyword := c.Query("keyword")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.SearchMerchants(c.Request.Context(), keyword, page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to search merchants")
		return
	}
	response.Success(c, result)
}

// @Summary 获取商家详情
// @Description 获取指定商家详情
// @Tags Merchants
// @Accept json
// @Produce json
// @Param id path int true "商家ID"
// @Success 200 {object} response.MerchantDetailResponse
// @Router /api/merchant/{id} [get]
func (h *PublicHandler) GetMerchantDetailByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid merchant ID")
		return
	}

	result, err := h.publicService.GetMerchantByID(c.Request.Context(), uint(id))
	if err != nil {
		response.NotFound(c, "Merchant not found")
		return
	}
	response.Success(c, result)
}

// @Summary 获取商家服务
// @Description 获取指定商家的服务列表
// @Tags Merchants
// @Accept json
// @Produce json
// @Param id path int true "商家ID"
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.MerchantServicesResponse
// @Router /api/merchant/{id}/services [get]
func (h *PublicHandler) GetMerchantServicesByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid merchant ID")
		return
	}
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.GetMerchantServices(c.Request.Context(), uint(id), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get merchant services")
		return
	}
	response.Success(c, result)
}

// @Summary 获取商家产品
// @Description 获取指定商家的产品列表
// @Tags Merchants
// @Accept json
// @Produce json
// @Param id path int true "商家ID"
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.MerchantProductsResponse
// @Router /api/merchant/{id}/products [get]
func (h *PublicHandler) GetMerchantProductsByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid merchant ID")
		return
	}
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.GetMerchantProducts(c.Request.Context(), uint(id), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get merchant products")
		return
	}
	response.Success(c, result)
}

// @Summary 获取商家评价
// @Description 获取指定商家的评价列表
// @Tags Merchants
// @Accept json
// @Produce json
// @Param id path int true "商家ID"
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.MerchantReviewsResponse
// @Router /api/merchant/{id}/reviews [get]
func (h *PublicHandler) GetMerchantReviewsByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid merchant ID")
		return
	}
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, err := h.publicService.GetMerchantReviews(c.Request.Context(), uint(id), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get merchant reviews")
		return
	}
	response.Success(c, result)
}

// @Summary 获取可用预约时段
// @Description 获取指定商家的可用预约时段
// @Tags Merchants
// @Accept json
// @Produce json
// @Param id path int true "商家ID"
// @Param date query string true "日期(格式:2006-01-02)"
// @Success 200 {object} response.AvailableSlotsResponse
// @Router /api/merchant/{id}/available-slots [get]
func (h *PublicHandler) GetAvailableSlotsByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid merchant ID")
		return
	}
	date := c.Query("date")
	if date == "" {
		response.BadRequest(c, nil, "Date is required")
		return
	}

	result, err := h.publicService.GetAvailableSlots(c.Request.Context(), uint(id), date)
	if err != nil {
		response.InternalError(c, "Failed to get available slots")
		return
	}
	response.Success(c, result)
}

// @Summary 获取公告列表
// @Description 获取公告列表
// @Tags Announcements
// @Accept json
// @Produce json
// @Param page query int false "页码" default(1)
// @Param page_size query int false "每页数量" default(10)
// @Success 200 {object} response.AnnouncementListResponse
// @Router /api/announcements [get]
func (h *PublicHandler) GetAnnouncements(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))

	result, total, err := h.publicService.GetAnnouncements(c.Request.Context(), page, pageSize)
	if err != nil {
		response.InternalError(c, "Failed to get announcements")
		return
	}
	response.Success(c, gin.H{
		"announcements": result,
		"total":         total,
		"page":          page,
		"page_size":     pageSize,
	})
}

// @Summary 获取公告详情
// @Description 获取指定公告详情
// @Tags Announcements
// @Accept json
// @Produce json
// @Param id path int true "公告ID"
// @Success 200 {object} response.Announcement
// @Router /api/announcements/{id} [get]
func (h *PublicHandler) GetAnnouncementByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, err, "Invalid announcement ID")
		return
	}

	result, err := h.publicService.GetAnnouncementByID(c.Request.Context(), uint(id))
	if err != nil {
		response.NotFound(c, "Announcement not found")
		return
	}
	response.Success(c, result)
}
