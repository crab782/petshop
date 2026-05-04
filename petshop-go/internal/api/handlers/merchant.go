package handlers

import (
	"net/http"
	"strconv"
	"time"

	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/api/middleware"
	"petshop-go/internal/repository"
	"petshop-go/internal/service"
	"petshop-go/pkg/errors"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type MerchantHandler struct {
	merchantService        *service.MerchantService
	serviceService        *service.ServiceManagementService
	productService        *service.MerchantProductService
	appointmentService    *service.MerchantAppointmentService
	orderService          *service.MerchantOrderService
	reviewService         *service.MerchantReviewService
	categoryService       *service.CategoryService
	merchantRepo          *repository.MerchantRepository
	appointmentRepo       *repository.AppointmentRepository
	orderRepo             *repository.OrderRepository
	reviewRepo            *repository.ReviewRepository
	productRepo           *repository.ProductRepository
}

func NewMerchantHandler(
	merchantService *service.MerchantService,
	serviceService *service.ServiceManagementService,
	productService *service.MerchantProductService,
	appointmentService *service.MerchantAppointmentService,
	orderService *service.MerchantOrderService,
	reviewService *service.MerchantReviewService,
	categoryService *service.CategoryService,
	merchantRepo *repository.MerchantRepository,
	appointmentRepo *repository.AppointmentRepository,
	orderRepo *repository.OrderRepository,
	reviewRepo *repository.ReviewRepository,
	productRepo *repository.ProductRepository,
) *MerchantHandler {
	return &MerchantHandler{
		merchantService:     merchantService,
		serviceService:       serviceService,
		productService:       productService,
		appointmentService:   appointmentService,
		orderService:         orderService,
		reviewService:        reviewService,
		categoryService:      categoryService,
		merchantRepo:         merchantRepo,
		appointmentRepo:      appointmentRepo,
		orderRepo:            orderRepo,
		reviewRepo:           reviewRepo,
		productRepo:          productRepo,
	}
}

func RequireMerchant() gin.HandlerFunc {
	return func(c *gin.Context) {
		userCtx, exists := middleware.GetUserContext(c)
		if !exists {
			response.Unauthorized(c, errors.ErrUnauthorized, "unauthorized")
			c.Abort()
			return
		}
		if userCtx.Role != "merchant" {
			response.Forbidden(c, "merchant access required")
			c.Abort()
			return
		}
		if userCtx.MerchantID == nil {
			response.Forbidden(c, "merchant id not found")
			c.Abort()
			return
		}
		c.Next()
	}
}

func (h *MerchantHandler) getMerchantID(c *gin.Context) uint {
	userCtx, _ := middleware.GetUserContext(c)
	return *userCtx.MerchantID
}

func (h *MerchantHandler) getPagination(c *gin.Context) (int, int) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))
	if page < 1 {
		page = 1
	}
	if pageSize < 1 || pageSize > 100 {
		pageSize = 10
	}
	return page, pageSize
}

func (h *MerchantHandler) parseID(c *gin.Context, paramName string) (uint, bool) {
	idStr := c.Param(paramName)
	id, err := strconv.ParseUint(idStr, 10, 32)
	if err != nil {
		response.BadRequest(c, err, "invalid id")
		return 0, false
	}
	return uint(id), true
}

func (h *MerchantHandler) parseIDs(c *gin.Context) ([]uint, bool) {
	var req request.ServiceBatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request body")
		return nil, false
	}
	return req.IDs, true
}

func (h *MerchantHandler) parseStatus(c *gin.Context) int {
	status, _ := strconv.Atoi(c.DefaultQuery("status", "0"))
	return status
}

type BusinessStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=0 1"`
}

type SettingsUpdateRequest struct {
	AutoConfirm  bool   `json:"auto_confirm"`
	NotifyEmail  bool   `json:"notify_email"`
	NotifySMS    bool   `json:"notify_sms"`
	WorkingHours string `json:"working_hours"`
	HolidayMode  bool   `json:"holiday_mode"`
}

type ToggleStatusRequest struct {
	Status int `json:"status" binding:"required,oneof=0 1"`
}

func (h *MerchantHandler) RegisterRoutes(rg *gin.RouterGroup) {
	merchant := rg.Group("/merchant")
	merchant.Use(RequireMerchant())
	{
		merchant.GET("/profile", h.GetMerchantProfile)
		merchant.GET("/info", h.GetMerchantInfo)
		merchant.PUT("/profile", h.UpdateMerchantProfile)

		merchant.GET("/services", h.GetServices)
		merchant.POST("/services", h.CreateService)
		merchant.GET("/services/:id", h.GetServiceByID)
		merchant.PUT("/services/:id", h.UpdateService)
		merchant.DELETE("/services/:id", h.DeleteService)
		merchant.PUT("/services/batch/status", h.BatchUpdateServiceStatus)
		merchant.DELETE("/services/batch", h.BatchDeleteServices)

		merchant.GET("/products", h.GetProducts)
		merchant.POST("/products", h.CreateProduct)
		merchant.GET("/products/:id", h.GetProductByID)
		merchant.PUT("/products/:id", h.UpdateProduct)
		merchant.DELETE("/products/:id", h.DeleteProduct)
		merchant.GET("/products/paged", h.GetProductsPaged)
		merchant.PUT("/products/:id/status", h.UpdateProductStatus)
		merchant.PUT("/products/batch/status", h.BatchUpdateProductStatus)
		merchant.DELETE("/products/batch", h.BatchDeleteProducts)

		merchant.GET("/appointments", h.GetAppointments)
		merchant.PUT("/appointments/:id/status", h.UpdateAppointmentStatus)
		merchant.GET("/appointments/recent", h.GetRecentAppointments)
		merchant.GET("/appointment-stats", h.GetAppointmentStats)
		merchant.GET("/appointment-stats/export", h.ExportAppointmentStats)

		merchant.GET("/orders", h.GetOrders)
		merchant.PUT("/orders/:id/status", h.UpdateOrderStatus)
		merchant.GET("/product-orders", h.GetProductOrders)
		merchant.PUT("/product-orders/:id/status", h.UpdateProductOrderStatus)
		merchant.PUT("/product-orders/:id/logistics", h.UpdateProductOrderLogistics)

		merchant.GET("/reviews", h.GetReviews)
		merchant.GET("/reviews/statistics", h.GetReviewStatistics)
		merchant.GET("/reviews/:id", h.GetReviewByID)
		merchant.PUT("/reviews/:id/reply", h.ReplyToReview)
		merchant.DELETE("/reviews/:id", h.DeleteReview)
		merchant.GET("/reviews/recent", h.GetRecentReviews)

		merchant.GET("/categories", h.GetCategories)
		merchant.POST("/categories", h.CreateCategory)
		merchant.PUT("/categories/:id", h.UpdateCategory)
		merchant.DELETE("/categories/:id", h.DeleteCategory)
		merchant.PUT("/categories/:id/status", h.UpdateCategoryStatus)
		merchant.PUT("/categories/batch/status", h.BatchUpdateCategoryStatus)
		merchant.DELETE("/categories/batch", h.BatchDeleteCategories)

		merchant.GET("/dashboard", h.GetDashboard)
		merchant.GET("/revenue-stats", h.GetRevenueStats)
		merchant.GET("/revenue-stats/export", h.ExportRevenueStats)

		merchant.GET("/settings", h.GetSettings)
		merchant.PUT("/settings", h.UpdateSettings)
		merchant.POST("/settings/toggle-status", h.ToggleBusinessStatus)

		merchant.POST("/change-password", h.ChangePassword)
		merchant.POST("/bind-phone", h.BindPhone)
		merchant.POST("/bind-email", h.BindEmail)
		merchant.POST("/send-verify-code", h.SendVerifyCode)
	}
}

func (h *MerchantHandler) GetMerchantProfile(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	result, err := h.merchantService.GetProfile(merchantID)
	if err != nil {
		response.InternalError(c, "failed to get profile")
		return
	}
	response.Success(c, result)
}

func (h *MerchantHandler) GetMerchantInfo(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	result, err := h.merchantService.GetInfo(merchantID)
	if err != nil {
		response.InternalError(c, "failed to get info")
		return
	}
	response.Success(c, result)
}

func (h *MerchantHandler) UpdateMerchantProfile(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.MerchantUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.merchantService.UpdateProfile(merchantID, &req); err != nil {
		response.InternalError(c, "failed to update profile")
		return
	}
	response.Success(c, gin.H{"message": "profile updated"})
}

func (h *MerchantHandler) GetServices(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	page, pageSize := h.getPagination(c)

	services, total, err := h.serviceService.GetServices(merchantID, page, pageSize)
	if err != nil {
		response.InternalError(c, "failed to get services")
		return
	}
	response.Success(c, response.ToPaginatedResponse(services, total, page, pageSize))
}

func (h *MerchantHandler) CreateService(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.ServiceCreateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.serviceService.CreateService(merchantID, &req); err != nil {
		response.InternalError(c, "failed to create service")
		return
	}
	response.Created(c, gin.H{"message": "service created"})
}

func (h *MerchantHandler) GetServiceByID(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	serviceID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	result, err := h.serviceService.GetServiceByID(merchantID, serviceID)
	if err != nil {
		response.InternalError(c, "failed to get service")
		return
	}
	response.Success(c, result)
}

func (h *MerchantHandler) UpdateService(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	serviceID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.ServiceUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.serviceService.UpdateService(merchantID, serviceID, &req); err != nil {
		response.InternalError(c, "failed to update service")
		return
	}
	response.Success(c, gin.H{"message": "service updated"})
}

func (h *MerchantHandler) DeleteService(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	serviceID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	if err := h.serviceService.DeleteService(merchantID, serviceID); err != nil {
		response.InternalError(c, "failed to delete service")
		return
	}
	response.Success(c, gin.H{"message": "service deleted"})
}

func (h *MerchantHandler) BatchUpdateServiceStatus(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.ServiceBatchStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.serviceService.BatchUpdateStatus(merchantID, req.IDs, req.Status); err != nil {
		response.InternalError(c, "failed to batch update status")
		return
	}
	response.Success(c, gin.H{"message": "services status updated"})
}

func (h *MerchantHandler) BatchDeleteServices(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.ServiceBatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.serviceService.BatchDelete(merchantID, req.IDs); err != nil {
		response.InternalError(c, "failed to batch delete services")
		return
	}
	response.Success(c, gin.H{"message": "services deleted"})
}

func (h *MerchantHandler) GetProducts(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	page, pageSize := h.getPagination(c)

	products, total, err := h.productService.GetProducts(merchantID, page, pageSize)
	if err != nil {
		response.InternalError(c, "failed to get products")
		return
	}
	response.Success(c, response.ToPaginatedResponse(products, total, page, pageSize))
}

func (h *MerchantHandler) CreateProduct(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.ProductCreateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.productService.CreateProduct(merchantID, &req); err != nil {
		response.InternalError(c, "failed to create product")
		return
	}
	response.Created(c, gin.H{"message": "product created"})
}

func (h *MerchantHandler) GetProductByID(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	productID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	result, err := h.productService.GetProductByID(merchantID, productID)
	if err != nil {
		response.InternalError(c, "failed to get product")
		return
	}
	response.Success(c, result)
}

func (h *MerchantHandler) UpdateProduct(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	productID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.ProductUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.productService.UpdateProduct(merchantID, productID, &req); err != nil {
		response.InternalError(c, "failed to update product")
		return
	}
	response.Success(c, gin.H{"message": "product updated"})
}

func (h *MerchantHandler) DeleteProduct(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	productID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	if err := h.productService.DeleteProduct(merchantID, productID); err != nil {
		response.InternalError(c, "failed to delete product")
		return
	}
	response.Success(c, gin.H{"message": "product deleted"})
}

func (h *MerchantHandler) GetProductsPaged(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.ProductPagedRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	result, err := h.productService.GetProductsPaged(merchantID, &req)
	if err != nil {
		response.InternalError(c, "failed to get products")
		return
	}
	response.Success(c, result)
}

func (h *MerchantHandler) UpdateProductStatus(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	productID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.ProductStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.productService.UpdateProductStatus(merchantID, productID, req.Status); err != nil {
		response.InternalError(c, "failed to update product status")
		return
	}
	response.Success(c, gin.H{"message": "product status updated"})
}

func (h *MerchantHandler) BatchUpdateProductStatus(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.ProductBatchStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.productService.BatchUpdateStatus(merchantID, req.IDs, req.Status); err != nil {
		response.InternalError(c, "failed to batch update status")
		return
	}
	response.Success(c, gin.H{"message": "products status updated"})
}

func (h *MerchantHandler) BatchDeleteProducts(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.ProductBatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.productService.BatchDelete(merchantID, req.IDs); err != nil {
		response.InternalError(c, "failed to batch delete products")
		return
	}
	response.Success(c, gin.H{"message": "products deleted"})
}

func (h *MerchantHandler) GetAppointments(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	page, pageSize := h.getPagination(c)
	status := h.parseStatus(c)

	appointments, total, err := h.appointmentService.GetAppointments(merchantID, page, pageSize, status)
	if err != nil {
		response.InternalError(c, "failed to get appointments")
		return
	}
	response.Success(c, response.ToPaginatedResponse(appointments, total, page, pageSize))
}

func (h *MerchantHandler) UpdateAppointmentStatus(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	appointmentID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.AppointmentStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.appointmentService.UpdateAppointmentStatus(merchantID, appointmentID, req.Status); err != nil {
		response.InternalError(c, "failed to update appointment status")
		return
	}
	response.Success(c, gin.H{"message": "appointment status updated"})
}

func (h *MerchantHandler) GetRecentAppointments(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	appointments, err := h.appointmentService.GetRecentAppointments(merchantID, limit)
	if err != nil {
		response.InternalError(c, "failed to get recent appointments")
		return
	}
	response.Success(c, appointments)
}

func (h *MerchantHandler) GetAppointmentStats(c *gin.Context) {
	merchantID := h.getMerchantID(c)

	stats, err := h.appointmentService.GetAppointmentStats(merchantID)
	if err != nil {
		response.InternalError(c, "failed to get appointment stats")
		return
	}
	response.Success(c, stats)
}

func (h *MerchantHandler) ExportAppointmentStats(c *gin.Context) {
	merchantID := h.getMerchantID(c)

	result, err := h.appointmentService.ExportAppointmentStats(merchantID)
	if err != nil {
		response.InternalError(c, "failed to export stats")
		return
	}
	response.Success(c, result)
}

func (h *MerchantHandler) GetOrders(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	page, pageSize := h.getPagination(c)
	status := h.parseStatus(c)

	orders, total, err := h.orderService.GetOrders(merchantID, page, pageSize, status)
	if err != nil {
		response.InternalError(c, "failed to get orders")
		return
	}
	response.Success(c, response.ToPaginatedResponse(orders, total, page, pageSize))
}

func (h *MerchantHandler) UpdateOrderStatus(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	orderID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.ProductOrderStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.orderService.UpdateOrderStatus(merchantID, orderID, req.Status); err != nil {
		response.InternalError(c, "failed to update order status")
		return
	}
	response.Success(c, gin.H{"message": "order status updated"})
}

func (h *MerchantHandler) GetProductOrders(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	page, pageSize := h.getPagination(c)
	status := h.parseStatus(c)

	orders, total, err := h.orderService.GetProductOrders(merchantID, page, pageSize, status)
	if err != nil {
		response.InternalError(c, "failed to get product orders")
		return
	}
	response.Success(c, response.ToPaginatedResponse(orders, total, page, pageSize))
}

func (h *MerchantHandler) UpdateProductOrderStatus(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	orderID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.ProductOrderStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.orderService.UpdateProductOrderStatus(merchantID, orderID, req.Status); err != nil {
		response.InternalError(c, "failed to update product order status")
		return
	}
	response.Success(c, gin.H{"message": "product order status updated"})
}

func (h *MerchantHandler) UpdateProductOrderLogistics(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	orderID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.LogisticsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.orderService.UpdateLogistics(merchantID, orderID, req.LogisticsCompany, req.TrackingNumber); err != nil {
		response.InternalError(c, "failed to update logistics")
		return
	}
	response.Success(c, gin.H{"message": "logistics updated"})
}

func (h *MerchantHandler) GetReviews(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	page, pageSize := h.getPagination(c)
	rating, _ := strconv.Atoi(c.DefaultQuery("rating", "0"))

	reviews, total, err := h.reviewService.GetReviews(merchantID, page, pageSize, rating)
	if err != nil {
		response.InternalError(c, "failed to get reviews")
		return
	}
	response.Success(c, response.ToPaginatedResponse(reviews, total, page, pageSize))
}

func (h *MerchantHandler) GetReviewStatistics(c *gin.Context) {
	merchantID := h.getMerchantID(c)

	stats, err := h.reviewService.GetReviewStatistics(merchantID)
	if err != nil {
		response.InternalError(c, "failed to get review statistics")
		return
	}
	response.Success(c, stats)
}

func (h *MerchantHandler) GetReviewByID(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	reviewID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	result, err := h.reviewService.GetReviewByID(merchantID, reviewID)
	if err != nil {
		response.InternalError(c, "failed to get review")
		return
	}
	response.Success(c, result)
}

func (h *MerchantHandler) ReplyToReview(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	reviewID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.ReviewReplyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.reviewService.ReplyToReview(merchantID, reviewID, req.Reply); err != nil {
		response.InternalError(c, "failed to reply to review")
		return
	}
	response.Success(c, gin.H{"message": "reply sent"})
}

func (h *MerchantHandler) DeleteReview(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	reviewID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	if err := h.reviewService.DeleteReview(merchantID, reviewID); err != nil {
		response.InternalError(c, "failed to delete review")
		return
	}
	response.Success(c, gin.H{"message": "review deleted"})
}

func (h *MerchantHandler) GetRecentReviews(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	reviews, err := h.reviewService.GetRecentReviews(merchantID, limit)
	if err != nil {
		response.InternalError(c, "failed to get recent reviews")
		return
	}
	response.Success(c, reviews)
}

func (h *MerchantHandler) GetCategories(c *gin.Context) {
	merchantID := h.getMerchantID(c)

	categories, err := h.categoryService.GetCategories(merchantID)
	if err != nil {
		response.InternalError(c, "failed to get categories")
		return
	}
	response.Success(c, categories)
}

func (h *MerchantHandler) CreateCategory(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.CategoryCreateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.categoryService.CreateCategory(merchantID, &req); err != nil {
		response.InternalError(c, "failed to create category")
		return
	}
	response.Created(c, gin.H{"message": "category created"})
}

func (h *MerchantHandler) UpdateCategory(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	categoryID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.CategoryUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.categoryService.UpdateCategory(merchantID, categoryID, &req); err != nil {
		response.InternalError(c, "failed to update category")
		return
	}
	response.Success(c, gin.H{"message": "category updated"})
}

func (h *MerchantHandler) DeleteCategory(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	categoryID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	if err := h.categoryService.DeleteCategory(merchantID, categoryID); err != nil {
		response.InternalError(c, "failed to delete category")
		return
	}
	response.Success(c, gin.H{"message": "category deleted"})
}

func (h *MerchantHandler) UpdateCategoryStatus(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	categoryID, ok := h.parseID(c, "id")
	if !ok {
		return
	}

	var req request.CategoryStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.categoryService.UpdateCategoryStatus(merchantID, categoryID, req.Status); err != nil {
		response.InternalError(c, "failed to update category status")
		return
	}
	response.Success(c, gin.H{"message": "category status updated"})
}

func (h *MerchantHandler) BatchUpdateCategoryStatus(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.CategoryBatchStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.categoryService.BatchUpdateCategoryStatus(merchantID, req.IDs, req.Status); err != nil {
		response.InternalError(c, "failed to batch update category status")
		return
	}
	response.Success(c, gin.H{"message": "categories status updated"})
}

func (h *MerchantHandler) BatchDeleteCategories(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.CategoryBatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.categoryService.BatchDeleteCategories(merchantID, req.IDs); err != nil {
		response.InternalError(c, "failed to batch delete categories")
		return
	}
	response.Success(c, gin.H{"message": "categories deleted"})
}

func (h *MerchantHandler) GetDashboard(c *gin.Context) {
	merchantID := h.getMerchantID(c)

	stats := &response.DashboardStatsResponse{}

	orders, _, _ := h.orderRepo.ListByMerchantID(merchantID, &repository.Pagination{Page: 1, PageSize: 1000})
	appointments, _, _ := h.appointmentRepo.ListByMerchantID(merchantID, &repository.Pagination{Page: 1, PageSize: 1000})
	reviews, _, _ := h.reviewRepo.ListByMerchantID(merchantID, &repository.Pagination{Page: 1, PageSize: 1000})

	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	for _, o := range orders {
		stats.TotalOrders++
		stats.TotalRevenue += o.TotalPrice
		if o.CreatedAt.After(today) || o.CreatedAt.Equal(today) {
			stats.TodayOrders++
			stats.TodayRevenue += o.TotalPrice
		}
		if o.Status == 1 {
			stats.PendingOrders++
		}
	}

	for _, a := range appointments {
		stats.TotalAppointments++
		if a.CreatedAt.After(today) || a.CreatedAt.Equal(today) {
			stats.TodayAppointments++
		}
		if a.Status == 1 {
			stats.PendingAppointments++
		}
	}

	totalRating := 0
	for _, r := range reviews {
		stats.TotalReviews++
		totalRating += r.Rating
	}
	if stats.TotalReviews > 0 {
		stats.AverageRating = float64(totalRating) / float64(stats.TotalReviews)
	}

	products, _, _ := h.productRepo.ListByMerchantID(merchantID, &repository.Pagination{Page: 1, PageSize: 1000})
	stats.TotalProducts = int64(len(products))

	response.Success(c, stats)
}

func (h *MerchantHandler) GetRevenueStats(c *gin.Context) {
	merchantID := h.getMerchantID(c)

	orders, _, _ := h.orderRepo.ListByMerchantID(merchantID, &repository.Pagination{Page: 1, PageSize: 1000})

	now := time.Now()
	weekData := make([]response.RevenueStatsResponse, 7)

	for i := 6; i >= 0; i-- {
		date := now.AddDate(0, 0, -i)
		dayStart := time.Date(date.Year(), date.Month(), date.Day(), 0, 0, 0, 0, date.Location())
		dayEnd := dayStart.AddDate(0, 0, 1)

		weekData[6-i] = response.RevenueStatsResponse{
			Date:            date.Format("2006-01-02"),
			Revenue:         0,
			OrdersCount:     0,
			AppointmentsCount: 0,
		}

		for _, o := range orders {
			if o.CreatedAt.After(dayStart) && o.CreatedAt.Before(dayEnd) {
				weekData[6-i].Revenue += o.TotalPrice
				weekData[6-i].OrdersCount++
			}
		}
	}

	response.Success(c, weekData)
}

func (h *MerchantHandler) ExportRevenueStats(c *gin.Context) {
	result := &response.ExportDataResponse{
		DownloadURL: "/api/merchant/revenue/export",
		ExpiresAt:   time.Now().Add(1 * time.Hour),
		FileName:    "revenue_export.csv",
	}
	response.Success(c, result)
}

func (h *MerchantHandler) GetSettings(c *gin.Context) {
	merchantID := h.getMerchantID(c)

	result, err := h.merchantService.GetSettings(merchantID)
	if err != nil {
		response.InternalError(c, "failed to get settings")
		return
	}
	response.Success(c, result)
}

func (h *MerchantHandler) UpdateSettings(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req SettingsUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	result, err := h.merchantService.GetSettings(merchantID)
	if err != nil {
		response.InternalError(c, "failed to get settings")
		return
	}

	if err := h.merchantService.UpdateSettings(merchantID, result.BusinessStatus); err != nil {
		response.InternalError(c, "failed to update settings")
		return
	}
	response.Success(c, gin.H{"message": "settings updated"})
}

func (h *MerchantHandler) ToggleBusinessStatus(c *gin.Context) {
	merchantID := h.getMerchantID(c)

	if err := h.merchantService.ToggleBusinessStatus(merchantID); err != nil {
		response.InternalError(c, "failed to toggle business status")
		return
	}
	response.Success(c, gin.H{"message": "business status toggled"})
}

func (h *MerchantHandler) ChangePassword(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.ChangePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.merchantService.ChangePassword(merchantID, req.OldPassword, req.NewPassword); err != nil {
		response.InternalError(c, "failed to change password")
		return
	}
	response.Success(c, gin.H{"message": "password changed"})
}

func (h *MerchantHandler) BindPhone(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.BindPhoneRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.merchantService.BindPhone(merchantID, req.Phone, req.VerifyCode); err != nil {
		response.InternalError(c, "failed to bind phone")
		return
	}
	response.Success(c, gin.H{"message": "phone bound"})
}

func (h *MerchantHandler) BindEmail(c *gin.Context) {
	merchantID := h.getMerchantID(c)
	var req request.BindEmailRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.merchantService.BindEmail(merchantID, req.Email, req.VerifyCode); err != nil {
		response.InternalError(c, "failed to bind email")
		return
	}
	response.Success(c, gin.H{"message": "email bound"})
}

func (h *MerchantHandler) SendVerifyCode(c *gin.Context) {
	var req request.SendVerifyCodeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err, "invalid request")
		return
	}

	if err := h.merchantService.SendVerifyCode(req.Target, req.Type); err != nil {
		response.InternalError(c, "failed to send verify code")
		return
	}
	response.Success(c, gin.H{"message": "verify code sent"})
}

func Success(c *gin.Context, data interface{}) {
	c.JSON(http.StatusOK, gin.H{
		"code":    0,
		"message": "success",
		"data":    data,
	})
}

func Created(c *gin.Context, data interface{}) {
	c.JSON(http.StatusCreated, gin.H{
		"code":    0,
		"message": "created",
		"data":    data,
	})
}
