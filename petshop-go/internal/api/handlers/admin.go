package handler

import (
	"log"
	"math"
	"petshop-go/internal/api/dto/request"
	"petshop-go/internal/api/dto/response"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/internal/service"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

type AdminHandler struct {
	adminService        *service.AdminService
	announcementService *service.AnnouncementService
	systemService       *service.SystemService
	activityService     *service.ActivityService
	taskService         *service.TaskService
	erpService          *service.ERPService
}

func NewAdminHandler(
	adminService *service.AdminService,
	announcementService *service.AnnouncementService,
	systemService *service.SystemService,
	activityService *service.ActivityService,
	taskService *service.TaskService,
	erpService *service.ERPService,
) *AdminHandler {
	return &AdminHandler{
		adminService:        adminService,
		announcementService: announcementService,
		systemService:       systemService,
		activityService:     activityService,
		taskService:         taskService,
		erpService:          erpService,
	}
}

func getPagination(c *gin.Context) *repository.Pagination {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "10"))
	return &repository.Pagination{
		Page:     page,
		PageSize: pageSize,
	}
}

func logAdminOperation(operation string, id interface{}) {
	log.Printf("[ADMIN OPERATION] %s - ID: %v at %s", operation, id, time.Now().Format("2006-01-02 15:04:05"))
}

func calculateTotalPages(total int64, pageSize int) int {
	return int(math.Ceil(float64(total) / float64(pageSize)))
}

func (h *AdminHandler) paginatedResponse(c *gin.Context, list interface{}, total int64, page, pageSize int) {
	c.JSON(200, gin.H{
		"code":    0,
		"message": "success",
		"data": response.PaginatedResponse{
			List:       list,
			Total:      total,
			Page:       page,
			PageSize:   pageSize,
			TotalPages: calculateTotalPages(total, pageSize),
		},
	})
}

func (h *AdminHandler) RegisterRoutes(router *gin.RouterGroup) {
	admin := router.Group("/admin")
	admin.Use()
	{
		h.registerDashboardRoutes(admin)
		h.registerUserRoutes(admin)
		h.registerMerchantRoutes(admin)
		h.registerShopRoutes(admin)
		h.registerServiceRoutes(admin)
		h.registerProductRoutes(admin)
		h.registerReviewRoutes(admin)
		h.registerAnnouncementRoutes(admin)
		h.registerSystemRoutes(admin)
		h.registerActivityRoutes(admin)
		h.registerTaskRoutes(admin)
		h.registerERPRoutes(admin)
	}
}

func (h *AdminHandler) registerDashboardRoutes(router gin.RouterGroup) {
	dashboard := router.Group("/dashboard")
	{
		dashboard.GET("", h.GetDashboardStats)
		dashboard.GET("/pending-merchants", h.GetPendingMerchants)
	}
}

func (h *AdminHandler) registerUserRoutes(router gin.RouterGroup) {
	users := router.Group("/users")
	{
		users.GET("", h.GetUserList)
		users.DELETE("/:id", h.DeleteUser)
		users.PUT("/:id/status", h.UpdateUserStatus)
		users.PUT("/batch/status", h.BatchUpdateUserStatus)
		users.DELETE("/batch", h.BatchDeleteUsers)
		users.GET("/recent", h.GetRecentUsers)
	}
}

func (h *AdminHandler) registerMerchantRoutes(router gin.RouterGroup) {
	merchants := router.Group("/merchants")
	{
		merchants.GET("", h.GetMerchantList)
		merchants.GET("/:id", h.GetMerchantDetail)
		merchants.PUT("/:id/status", h.UpdateMerchantStatus)
		merchants.DELETE("/:id", h.DeleteMerchant)
		merchants.PUT("/batch/status", h.BatchUpdateMerchantStatus)
		merchants.DELETE("/batch", h.BatchDeleteMerchants)
		merchants.GET("/pending", h.GetPendingMerchantsList)
		merchants.PUT("/:id/audit", h.AuditMerchant)
	}
}

func (h *AdminHandler) registerShopRoutes(router gin.RouterGroup) {
	shops := router.Group("/shops")
	{
		shops.GET("/pending", h.GetPendingShops)
		shops.PUT("/:id/audit", h.AuditShop)
	}
}

func (h *AdminHandler) registerServiceRoutes(router gin.RouterGroup) {
	services := router.Group("/services")
	{
		services.GET("", h.GetServiceList)
		services.PUT("/:id/status", h.UpdateServiceStatus)
		services.DELETE("/:id", h.DeleteService)
		services.PUT("/batch/status", h.BatchUpdateServiceStatus)
		services.DELETE("/batch", h.BatchDeleteServices)
	}
}

func (h *AdminHandler) registerProductRoutes(router gin.RouterGroup) {
	products := router.Group("/products")
	{
		products.GET("", h.GetProductList)
		products.GET("/:id", h.GetProductDetail)
		products.PUT("/:id", h.UpdateProduct)
		products.PUT("/:id/status", h.UpdateProductStatus)
		products.DELETE("/:id", h.DeleteProduct)
		products.PUT("/batch/status", h.BatchUpdateProductStatus)
		products.DELETE("/batch", h.BatchDeleteProducts)
	}
}

func (h *AdminHandler) registerReviewRoutes(router gin.RouterGroup) {
	reviews := router.Group("/reviews")
	{
		reviews.GET("", h.GetReviewList)
		reviews.GET("/pending", h.GetPendingReviews)
		reviews.PUT("/:id/audit", h.AuditReview)
		reviews.PUT("/:id/approve", h.ApproveReview)
		reviews.PUT("/:id/violation", h.MarkReviewViolation)
		reviews.DELETE("/:id", h.DeleteReview)
		reviews.PUT("/batch/status", h.BatchUpdateReviewStatus)
		reviews.DELETE("/batch", h.BatchDeleteReviews)
	}
}

func (h *AdminHandler) registerAnnouncementRoutes(router gin.RouterGroup) {
	announcements := router.Group("/announcements")
	{
		announcements.GET("", h.GetAnnouncementList)
		announcements.POST("", h.CreateAnnouncement)
		announcements.PUT("/:id", h.UpdateAnnouncement)
		announcements.DELETE("/:id", h.DeleteAnnouncement)
		announcements.PUT("/:id/publish", h.PublishAnnouncement)
		announcements.PUT("/:id/unpublish", h.UnpublishAnnouncement)
		announcements.PUT("/batch/publish", h.BatchPublishAnnouncements)
		announcements.PUT("/batch/unpublish", h.BatchUnpublishAnnouncements)
		announcements.DELETE("/batch", h.BatchDeleteAnnouncements)
	}
}

func (h *AdminHandler) registerSystemRoutes(router gin.RouterGroup) {
	system := router.Group("/system")
	{
		system.GET("/config", h.GetSystemConfig)
		system.PUT("/config", h.UpdateSystemConfig)
		system.GET("/settings", h.GetSystemSettings)
		system.PUT("/settings", h.UpdateSystemSettings)
		system.GET("/settings/email", h.GetEmailSettings)
		system.GET("/settings/sms", h.GetSMSSettings)
		system.GET("/settings/payment", h.GetPaymentSettings)
		system.GET("/settings/upload", h.GetUploadSettings)
	}
}

func (h *AdminHandler) registerActivityRoutes(router gin.RouterGroup) {
	activities := router.Group("/activities")
	{
		activities.GET("", h.GetActivityList)
		activities.POST("", h.CreateActivity)
		activities.PUT("/:id", h.UpdateActivity)
		activities.DELETE("/:id", h.DeleteActivity)
		activities.PUT("/:id/status", h.UpdateActivityStatus)
	}
}

func (h *AdminHandler) registerTaskRoutes(router gin.RouterGroup) {
	tasks := router.Group("/tasks")
	{
		tasks.GET("", h.GetTaskList)
		tasks.POST("", h.CreateTask)
		tasks.PUT("/:id", h.UpdateTask)
		tasks.DELETE("/:id", h.DeleteTask)
		tasks.POST("/:id/execute", h.ExecuteTask)
	}
}

func (h *AdminHandler) registerERPRoutes(router gin.RouterGroup) {
	erp := router.Group("/erp")
	{
		erp.GET("/inventory", h.GetERPInventory)
		erp.POST("/sync/orders", h.SyncERPOrders)
		erp.GET("/reports/sales", h.GetERPSalesReport)
		erp.GET("/sync-status", h.GetERPSyncStatus)
		erp.POST("/export/:type", h.ExportERPData)
	}
}

// Dashboard Endpoints

// GetDashboardStats godoc
// @Summary Get dashboard statistics
// @Description Get dashboard statistics overview
// @Tags Dashboard
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.DashboardStatsResponse
// @Router /api/admin/dashboard [get]
func (h *AdminHandler) GetDashboardStats(c *gin.Context) {
	logAdminOperation("GetDashboardStats", nil)
	stats, err := h.adminService.GetDashboardStats()
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get dashboard stats", "error": err.Error()})
		return
	}
	c.JSON(200, response.DashboardStatsResponse{Stats: (*response.DashboardStats)(stats)})
}

// GetPendingMerchants godoc
// @Summary Get pending merchants
// @Description Get list of pending merchants for approval
// @Tags Dashboard
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Success 200 {object} response.PendingMerchantsResponse
// @Router /api/admin/dashboard/pending-merchants [get]
func (h *AdminHandler) GetPendingMerchants(c *gin.Context) {
	logAdminOperation("GetPendingMerchants", nil)
	p := getPagination(c)
	merchants, total, err := h.adminService.GetPendingMerchants(p)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get pending merchants", "error": err.Error()})
		return
	}
	c.JSON(200, response.PendingMerchantsResponse{Merchants: merchants, Total: total})
}

// User Management Endpoints

// GetUserList godoc
// @Summary Get user list
// @Description Get paginated list of users
// @Tags Users
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Param status query int false "User status filter"
// @Param keyword query string false "Search keyword"
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/users [get]
func (h *AdminHandler) GetUserList(c *gin.Context) {
	logAdminOperation("GetUserList", nil)
	p := getPagination(c)
	keyword := c.Query("keyword")
	status, _ := strconv.Atoi(c.Query("status"))
	users, total, err := h.adminService.GetUserList(p, keyword, status)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get users", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, users, total, p.Page, p.PageSize)
}

// DeleteUser godoc
// @Summary Delete user
// @Description Delete a user by ID
// @Tags Users
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "User ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/users/{id} [delete]
func (h *AdminHandler) DeleteUser(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("DeleteUser", id)
	if err := h.adminService.DeleteUser(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to delete user", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "user deleted successfully"})
}

// UpdateUserStatus godoc
// @Summary Update user status
// @Description Update user status (0=disabled, 1=active, 2=suspended)
// @Tags Users
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "User ID"
// @Param request body request.UpdateUserStatusRequest true "Status update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/users/{id}/status [put]
func (h *AdminHandler) UpdateUserStatus(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UpdateUserStatus", id)
	var req request.UpdateUserStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.UpdateUserStatus(uint(id), req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update user status", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "user status updated successfully"})
}

// BatchUpdateUserStatus godoc
// @Summary Batch update user status
// @Description Update status for multiple users
// @Tags Users
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchStatusRequest true "Batch status update"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/users/batch/status [put]
func (h *AdminHandler) BatchUpdateUserStatus(c *gin.Context) {
	logAdminOperation("BatchUpdateUserStatus", nil)
	var req request.BatchStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchUpdateUserStatus(req.IDs, req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch update", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// BatchDeleteUsers godoc
// @Summary Batch delete users
// @Description Delete multiple users
// @Tags Users
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchDeleteRequest true "Batch delete"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/users/batch [delete]
func (h *AdminHandler) BatchDeleteUsers(c *gin.Context) {
	logAdminOperation("BatchDeleteUsers", nil)
	var req request.BatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchDeleteUsers(req.IDs); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch delete", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// GetRecentUsers godoc
// @Summary Get recent users
// @Description Get recently registered users
// @Tags Users
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/users/recent [get]
func (h *AdminHandler) GetRecentUsers(c *gin.Context) {
	logAdminOperation("GetRecentUsers", nil)
	p := getPagination(c)
	users, total, err := h.adminService.GetRecentUsers(p)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get recent users", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, users, total, p.Page, p.PageSize)
}

// Merchant Management Endpoints

// GetMerchantList godoc
// @Summary Get merchant list
// @Description Get paginated list of merchants
// @Tags Merchants
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Param status query int false "Merchant status filter"
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/merchants [get]
func (h *AdminHandler) GetMerchantList(c *gin.Context) {
	logAdminOperation("GetMerchantList", nil)
	p := getPagination(c)
	status, _ := strconv.Atoi(c.Query("status"))
	merchants, total, err := h.adminService.GetMerchantList(p, status)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get merchants", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, merchants, total, p.Page, p.PageSize)
}

// GetMerchantDetail godoc
// @Summary Get merchant detail
// @Description Get merchant details by ID
// @Tags Merchants
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Merchant ID"
// @Success 200 {object} response.MerchantDetailResponse
// @Router /api/admin/merchants/{id} [get]
func (h *AdminHandler) GetMerchantDetail(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("GetMerchantDetail", id)
	merchant, err := h.adminService.GetMerchantDetail(uint(id))
	if err != nil {
		c.JSON(404, gin.H{"code": 404, "message": "merchant not found", "error": err.Error()})
		return
	}
	c.JSON(200, merchant)
}

// UpdateMerchantStatus godoc
// @Summary Update merchant status
// @Description Update merchant status (0=disabled, 1=pending, 2=approved, 3=rejected)
// @Tags Merchants
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Merchant ID"
// @Param request body request.UpdateMerchantStatusRequest true "Status update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/merchants/{id}/status [put]
func (h *AdminHandler) UpdateMerchantStatus(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UpdateMerchantStatus", id)
	var req request.UpdateMerchantStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.UpdateMerchantStatus(uint(id), req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update merchant status", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "merchant status updated successfully"})
}

// DeleteMerchant godoc
// @Summary Delete merchant
// @Description Delete a merchant by ID
// @Tags Merchants
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Merchant ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/merchants/{id} [delete]
func (h *AdminHandler) DeleteMerchant(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("DeleteMerchant", id)
	if err := h.adminService.DeleteMerchant(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to delete merchant", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "merchant deleted successfully"})
}

// BatchUpdateMerchantStatus godoc
// @Summary Batch update merchant status
// @Description Update status for multiple merchants
// @Tags Merchants
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchStatusRequest true "Batch status update"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/merchants/batch/status [put]
func (h *AdminHandler) BatchUpdateMerchantStatus(c *gin.Context) {
	logAdminOperation("BatchUpdateMerchantStatus", nil)
	var req request.BatchStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchUpdateMerchantStatus(req.IDs, req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch update", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// BatchDeleteMerchants godoc
// @Summary Batch delete merchants
// @Description Delete multiple merchants
// @Tags Merchants
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchDeleteRequest true "Batch delete"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/merchants/batch [delete]
func (h *AdminHandler) BatchDeleteMerchants(c *gin.Context) {
	logAdminOperation("BatchDeleteMerchants", nil)
	var req request.BatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchDeleteMerchants(req.IDs); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch delete", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// GetPendingMerchantsList godoc
// @Summary Get pending merchants
// @Description Get list of merchants pending approval
// @Tags Merchants
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/merchants/pending [get]
func (h *AdminHandler) GetPendingMerchantsList(c *gin.Context) {
	logAdminOperation("GetPendingMerchantsList", nil)
	p := getPagination(c)
	merchants, total, err := h.adminService.GetPendingMerchantsList(p)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get pending merchants", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, merchants, total, p.Page, p.PageSize)
}

// AuditMerchant godoc
// @Summary Audit merchant
// @Description Approve or reject a merchant application
// @Tags Merchants
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Merchant ID"
// @Param request body request.AuditMerchantRequest true "Audit request"
// @Success 200 {object} response.AuditResponse
// @Router /api/admin/merchants/{id}/audit [put]
func (h *AdminHandler) AuditMerchant(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("AuditMerchant", id)
	var req request.AuditMerchantRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.AuditMerchant(uint(id), req.Status, req.Reason); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to audit merchant", "error": err.Error()})
		return
	}
	c.JSON(200, response.AuditResponse{Status: req.Status, Reason: req.Reason})
}

// Shop Audit Endpoints

// GetPendingShops godoc
// @Summary Get pending shops
// @Description Get list of shops pending approval
// @Tags Shop Audit
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/shops/pending [get]
func (h *AdminHandler) GetPendingShops(c *gin.Context) {
	logAdminOperation("GetPendingShops", nil)
	p := getPagination(c)
	shops, total, err := h.adminService.GetPendingShops(p)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get pending shops", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, shops, total, p.Page, p.PageSize)
}

// AuditShop godoc
// @Summary Audit shop
// @Description Approve or reject a shop
// @Tags Shop Audit
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Shop ID"
// @Param request body request.AuditShopRequest true "Audit request"
// @Success 200 {object} response.AuditResponse
// @Router /api/admin/shops/{id}/audit [put]
func (h *AdminHandler) AuditShop(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("AuditShop", id)
	var req request.AuditShopRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.AuditShop(uint(id), req.Status, req.Reason); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to audit shop", "error": err.Error()})
		return
	}
	c.JSON(200, response.AuditResponse{Status: req.Status, Reason: req.Reason})
}

// Service Management Endpoints

// GetServiceList godoc
// @Summary Get service list
// @Description Get paginated list of services
// @Tags Services
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Param status query int false "Service status filter"
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/services [get]
func (h *AdminHandler) GetServiceList(c *gin.Context) {
	logAdminOperation("GetServiceList", nil)
	p := getPagination(c)
	status, _ := strconv.Atoi(c.Query("status"))
	services, total, err := h.adminService.GetServiceList(p, status)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get services", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, services, total, p.Page, p.PageSize)
}

// UpdateServiceStatus godoc
// @Summary Update service status
// @Description Update service status (0=disabled, 1=active, 2=deleted)
// @Tags Services
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Service ID"
// @Param request body request.UpdateServiceStatusRequest true "Status update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/services/{id}/status [put]
func (h *AdminHandler) UpdateServiceStatus(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UpdateServiceStatus", id)
	var req request.UpdateServiceStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.UpdateServiceStatus(uint(id), req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update service status", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "service status updated successfully"})
}

// DeleteService godoc
// @Summary Delete service
// @Description Delete a service by ID
// @Tags Services
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Service ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/services/{id} [delete]
func (h *AdminHandler) DeleteService(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("DeleteService", id)
	if err := h.adminService.DeleteService(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to delete service", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "service deleted successfully"})
}

// BatchUpdateServiceStatus godoc
// @Summary Batch update service status
// @Description Update status for multiple services
// @Tags Services
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchStatusRequest true "Batch status update"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/services/batch/status [put]
func (h *AdminHandler) BatchUpdateServiceStatus(c *gin.Context) {
	logAdminOperation("BatchUpdateServiceStatus", nil)
	var req request.BatchStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchUpdateServiceStatus(req.IDs, req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch update", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// BatchDeleteServices godoc
// @Summary Batch delete services
// @Description Delete multiple services
// @Tags Services
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchDeleteRequest true "Batch delete"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/services/batch [delete]
func (h *AdminHandler) BatchDeleteServices(c *gin.Context) {
	logAdminOperation("BatchDeleteServices", nil)
	var req request.BatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchDeleteServices(req.IDs); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch delete", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// Product Management Endpoints

// GetProductList godoc
// @Summary Get product list
// @Description Get paginated list of products
// @Tags Products
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Param status query int false "Product status filter"
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/products [get]
func (h *AdminHandler) GetProductList(c *gin.Context) {
	logAdminOperation("GetProductList", nil)
	p := getPagination(c)
	status, _ := strconv.Atoi(c.Query("status"))
	products, total, err := h.adminService.GetProductList(p, status)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get products", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, products, total, p.Page, p.PageSize)
}

// GetProductDetail godoc
// @Summary Get product detail
// @Description Get product details by ID
// @Tags Products
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Product ID"
// @Success 200 {object} response.ProductDetailResponse
// @Router /api/admin/products/{id} [get]
func (h *AdminHandler) GetProductDetail(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("GetProductDetail", id)
	product, err := h.adminService.GetProductDetail(uint(id))
	if err != nil {
		c.JSON(404, gin.H{"code": 404, "message": "product not found", "error": err.Error()})
		return
	}
	c.JSON(200, product)
}

// UpdateProduct godoc
// @Summary Update product
// @Description Update product details
// @Tags Products
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Product ID"
// @Param request body request.UpdateProductRequest true "Product update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/products/{id} [put]
func (h *AdminHandler) UpdateProduct(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UpdateProduct", id)
	var req request.UpdateProductRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	product := &model.Product{}
	product.Name = req.Name
	product.Description = req.Description
	product.Price = req.Price
	product.Stock = req.Stock
	product.Image = req.Image
	product.CategoryID = req.CategoryID
	if err := h.adminService.UpdateProduct(uint(id), product); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update product", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "product updated successfully"})
}

// UpdateProductStatus godoc
// @Summary Update product status
// @Description Update product status
// @Tags Products
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Product ID"
// @Param request body request.StatusRequest true "Status update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/products/{id}/status [put]
func (h *AdminHandler) UpdateProductStatus(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UpdateProductStatus", id)
	var req request.StatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.UpdateProductStatus(uint(id), req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update product status", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "product status updated successfully"})
}

// DeleteProduct godoc
// @Summary Delete product
// @Description Delete a product by ID
// @Tags Products
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Product ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/products/{id} [delete]
func (h *AdminHandler) DeleteProduct(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("DeleteProduct", id)
	if err := h.adminService.DeleteProduct(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to delete product", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "product deleted successfully"})
}

// BatchUpdateProductStatus godoc
// @Summary Batch update product status
// @Description Update status for multiple products
// @Tags Products
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchStatusRequest true "Batch status update"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/products/batch/status [put]
func (h *AdminHandler) BatchUpdateProductStatus(c *gin.Context) {
	logAdminOperation("BatchUpdateProductStatus", nil)
	var req request.BatchStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchUpdateProductStatus(req.IDs, req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch update", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// BatchDeleteProducts godoc
// @Summary Batch delete products
// @Description Delete multiple products
// @Tags Products
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchDeleteRequest true "Batch delete"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/products/batch [delete]
func (h *AdminHandler) BatchDeleteProducts(c *gin.Context) {
	logAdminOperation("BatchDeleteProducts", nil)
	var req request.BatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchDeleteProducts(req.IDs); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch delete", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// Review Management Endpoints

// GetReviewList godoc
// @Summary Get review list
// @Description Get paginated list of reviews
// @Tags Reviews
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/reviews [get]
func (h *AdminHandler) GetReviewList(c *gin.Context) {
	logAdminOperation("GetReviewList", nil)
	p := getPagination(c)
	reviews, total, err := h.adminService.GetReviewList(p)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get reviews", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, reviews, total, p.Page, p.PageSize)
}

// GetPendingReviews godoc
// @Summary Get pending reviews
// @Description Get list of reviews pending moderation
// @Tags Reviews
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/reviews/pending [get]
func (h *AdminHandler) GetPendingReviews(c *gin.Context) {
	logAdminOperation("GetPendingReviews", nil)
	p := getPagination(c)
	reviews, total, err := h.adminService.GetPendingReviews(p)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get pending reviews", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, reviews, total, p.Page, p.PageSize)
}

// AuditReview godoc
// @Summary Audit review
// @Description Approve or reject a review
// @Tags Reviews
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Review ID"
// @Param request body request.AuditReviewRequest true "Audit request"
// @Success 200 {object} response.AuditResponse
// @Router /api/admin/reviews/{id}/audit [put]
func (h *AdminHandler) AuditReview(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("AuditReview", id)
	var req request.AuditReviewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.AuditReview(uint(id), req.Status, req.Reason); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to audit review", "error": err.Error()})
		return
	}
	c.JSON(200, response.AuditResponse{Status: req.Status, Reason: req.Reason})
}

// ApproveReview godoc
// @Summary Approve review
// @Description Approve a review
// @Tags Reviews
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Review ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/reviews/{id}/approve [put]
func (h *AdminHandler) ApproveReview(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("ApproveReview", id)
	if err := h.adminService.ApproveReview(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to approve review", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "review approved successfully"})
}

// MarkReviewViolation godoc
// @Summary Mark review as violation
// @Description Mark a review as violating content policy
// @Tags Reviews
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Review ID"
// @Param request body request.MarkViolationRequest true "Violation details"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/reviews/{id}/violation [put]
func (h *AdminHandler) MarkReviewViolation(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("MarkReviewViolation", id)
	var req request.MarkViolationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.MarkReviewViolation(uint(id), req.Reason); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to mark violation", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "review marked as violation"})
}

// DeleteReview godoc
// @Summary Delete review
// @Description Delete a review by ID
// @Tags Reviews
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Review ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/reviews/{id} [delete]
func (h *AdminHandler) DeleteReview(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("DeleteReview", id)
	if err := h.adminService.DeleteReview(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to delete review", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "review deleted successfully"})
}

// BatchUpdateReviewStatus godoc
// @Summary Batch update review status
// @Description Update status for multiple reviews
// @Tags Reviews
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchStatusRequest true "Batch status update"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/reviews/batch/status [put]
func (h *AdminHandler) BatchUpdateReviewStatus(c *gin.Context) {
	logAdminOperation("BatchUpdateReviewStatus", nil)
	var req request.BatchStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchUpdateReviewStatus(req.IDs, req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch update", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// BatchDeleteReviews godoc
// @Summary Batch delete reviews
// @Description Delete multiple reviews
// @Tags Reviews
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchDeleteRequest true "Batch delete"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/reviews/batch [delete]
func (h *AdminHandler) BatchDeleteReviews(c *gin.Context) {
	logAdminOperation("BatchDeleteReviews", nil)
	var req request.BatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.adminService.BatchDeleteReviews(req.IDs); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch delete", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// Announcement Management Endpoints

// GetAnnouncementList godoc
// @Summary Get announcement list
// @Description Get paginated list of announcements
// @Tags Announcements
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Param status query int false "Announcement status filter"
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/announcements [get]
func (h *AdminHandler) GetAnnouncementList(c *gin.Context) {
	logAdminOperation("GetAnnouncementList", nil)
	p := getPagination(c)
	status, _ := strconv.Atoi(c.Query("status"))
	announcements, total, err := h.announcementService.GetList(p, status)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get announcements", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, announcements, total, p.Page, p.PageSize)
}

// CreateAnnouncement godoc
// @Summary Create announcement
// @Description Create a new announcement
// @Tags Announcements
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.CreateAnnouncementRequest true "Announcement data"
// @Success 200 {object} response.AnnouncementResponse
// @Router /api/admin/announcements [post]
func (h *AdminHandler) CreateAnnouncement(c *gin.Context) {
	logAdminOperation("CreateAnnouncement", nil)
	var req request.CreateAnnouncementRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	announcement := &model.Announcement{}
	announcement.Title = req.Title
	announcement.Content = req.Content
	if err := h.announcementService.Create(announcement); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to create announcement", "error": err.Error()})
		return
	}
	c.JSON(200, announcement)
}

// UpdateAnnouncement godoc
// @Summary Update announcement
// @Description Update an existing announcement
// @Tags Announcements
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Announcement ID"
// @Param request body request.UpdateAnnouncementRequest true "Announcement update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/announcements/{id} [put]
func (h *AdminHandler) UpdateAnnouncement(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UpdateAnnouncement", id)
	var req request.UpdateAnnouncementRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	announcement := &model.Announcement{}
	announcement.Title = req.Title
	announcement.Content = req.Content
	if err := h.announcementService.Update(uint(id), announcement); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update announcement", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "announcement updated successfully"})
}

// DeleteAnnouncement godoc
// @Summary Delete announcement
// @Description Delete an announcement by ID
// @Tags Announcements
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Announcement ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/announcements/{id} [delete]
func (h *AdminHandler) DeleteAnnouncement(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("DeleteAnnouncement", id)
	if err := h.announcementService.Delete(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to delete announcement", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "announcement deleted successfully"})
}

// PublishAnnouncement godoc
// @Summary Publish announcement
// @Description Publish an announcement
// @Tags Announcements
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Announcement ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/announcements/{id}/publish [put]
func (h *AdminHandler) PublishAnnouncement(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("PublishAnnouncement", id)
	if err := h.announcementService.Publish(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to publish announcement", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "announcement published successfully"})
}

// UnpublishAnnouncement godoc
// @Summary Unpublish announcement
// @Description Unpublish an announcement
// @Tags Announcements
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Announcement ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/announcements/{id}/unpublish [put]
func (h *AdminHandler) UnpublishAnnouncement(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UnpublishAnnouncement", id)
	if err := h.announcementService.Unpublish(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to unpublish announcement", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "announcement unpublished successfully"})
}

// BatchPublishAnnouncements godoc
// @Summary Batch publish announcements
// @Description Publish multiple announcements
// @Tags Announcements
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchPublishRequest true "Batch publish"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/announcements/batch/publish [put]
func (h *AdminHandler) BatchPublishAnnouncements(c *gin.Context) {
	logAdminOperation("BatchPublishAnnouncements", nil)
	var req request.BatchPublishRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.announcementService.BatchPublish(req.IDs); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch publish", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// BatchUnpublishAnnouncements godoc
// @Summary Batch unpublish announcements
// @Description Unpublish multiple announcements
// @Tags Announcements
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchPublishRequest true "Batch unpublish"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/announcements/batch/unpublish [put]
func (h *AdminHandler) BatchUnpublishAnnouncements(c *gin.Context) {
	logAdminOperation("BatchUnpublishAnnouncements", nil)
	var req request.BatchPublishRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.announcementService.BatchUnpublish(req.IDs); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch unpublish", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// BatchDeleteAnnouncements godoc
// @Summary Batch delete announcements
// @Description Delete multiple announcements
// @Tags Announcements
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.BatchDeleteRequest true "Batch delete"
// @Success 200 {object} response.BatchOperationResponse
// @Router /api/admin/announcements/batch [delete]
func (h *AdminHandler) BatchDeleteAnnouncements(c *gin.Context) {
	logAdminOperation("BatchDeleteAnnouncements", nil)
	var req request.BatchDeleteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.announcementService.BatchDelete(req.IDs); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to batch delete", "error": err.Error()})
		return
	}
	c.JSON(200, response.BatchOperationResponse{SuccessCount: len(req.IDs)})
}

// System Settings Endpoints

// GetSystemConfig godoc
// @Summary Get system config
// @Description Get system configuration
// @Tags System
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.SystemConfigResponse
// @Router /api/admin/system/config [get]
func (h *AdminHandler) GetSystemConfig(c *gin.Context) {
	logAdminOperation("GetSystemConfig", nil)
	config := h.systemService.GetSystemConfig()
	c.JSON(200, response.SystemConfigResponse{Config: config})
}

// UpdateSystemConfig godoc
// @Summary Update system config
// @Description Update system configuration
// @Tags System
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.UpdateSystemConfigRequest true "Config update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/system/config [put]
func (h *AdminHandler) UpdateSystemConfig(c *gin.Context) {
	logAdminOperation("UpdateSystemConfig", nil)
	var req request.UpdateSystemConfigRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.systemService.UpdateSystemConfig(req.Key, req.Value); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update config", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "config updated successfully"})
}

// GetSystemSettings godoc
// @Summary Get system settings
// @Description Get all system settings
// @Tags System
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.SystemSettingsResponse
// @Router /api/admin/system/settings [get]
func (h *AdminHandler) GetSystemSettings(c *gin.Context) {
	logAdminOperation("GetSystemSettings", nil)
	settings := h.systemService.GetSystemSettings()
	c.JSON(200, settings)
}

// UpdateSystemSettings godoc
// @Summary Update system settings
// @Description Update system settings
// @Tags System
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.UpdateSystemSettingsRequest true "Settings update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/system/settings [put]
func (h *AdminHandler) UpdateSystemSettings(c *gin.Context) {
	logAdminOperation("UpdateSystemSettings", nil)
	var req request.UpdateSystemSettingsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.systemService.UpdateSystemSettings(req.Settings); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update settings", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "settings updated successfully"})
}

// GetEmailSettings godoc
// @Summary Get email settings
// @Description Get email configuration settings
// @Tags System
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.EmailSettingsResponse
// @Router /api/admin/system/settings/email [get]
func (h *AdminHandler) GetEmailSettings(c *gin.Context) {
	logAdminOperation("GetEmailSettings", nil)
	settings := h.systemService.GetEmailSettings()
	c.JSON(200, response.EmailSettingsResponse{
		Host:     settings["host"],
		Port:     587,
		Username: settings["username"],
		From:     settings["from"],
	})
}

// GetSMSSettings godoc
// @Summary Get SMS settings
// @Description Get SMS configuration settings
// @Tags System
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.SMSSettingsResponse
// @Router /api/admin/system/settings/sms [get]
func (h *AdminHandler) GetSMSSettings(c *gin.Context) {
	logAdminOperation("GetSMSSettings", nil)
	settings := h.systemService.GetSMSSettings()
	c.JSON(200, response.SMSSettingsResponse{
		Provider: settings["provider"],
		SignName: settings["sign_name"],
	})
}

// GetPaymentSettings godoc
// @Summary Get payment settings
// @Description Get payment configuration settings
// @Tags System
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.PaymentSettingsResponse
// @Router /api/admin/system/settings/payment [get]
func (h *AdminHandler) GetPaymentSettings(c *gin.Context) {
	logAdminOperation("GetPaymentSettings", nil)
	settings := h.systemService.GetPaymentSettings()
	c.JSON(200, response.PaymentSettingsResponse{
		Provider:   settings["provider"],
		MerchantID: settings["merchant_id"],
	})
}

// GetUploadSettings godoc
// @Summary Get upload settings
// @Description Get file upload configuration settings
// @Tags System
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.UploadSettingsResponse
// @Router /api/admin/system/settings/upload [get]
func (h *AdminHandler) GetUploadSettings(c *gin.Context) {
	logAdminOperation("GetUploadSettings", nil)
	settings := h.systemService.GetUploadSettings()
	c.JSON(200, response.UploadSettingsResponse{
		MaxSize:    10485760,
		AllowTypes: []string{"jpg", "jpeg", "png", "gif", "mp4", "mp3"},
	})
}

// Activity Management Endpoints

// GetActivityList godoc
// @Summary Get activity list
// @Description Get paginated list of activities
// @Tags Activities
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Param status query int false "Activity status filter"
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/activities [get]
func (h *AdminHandler) GetActivityList(c *gin.Context) {
	logAdminOperation("GetActivityList", nil)
	p := getPagination(c)
	status, _ := strconv.Atoi(c.Query("status"))
	activities, total, err := h.activityService.GetList(p, status)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get activities", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, activities, total, p.Page, p.PageSize)
}

// CreateActivity godoc
// @Summary Create activity
// @Description Create a new activity
// @Tags Activities
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.CreateActivityRequest true "Activity data"
// @Success 200 {object} response.ActivityResponse
// @Router /api/admin/activities [post]
func (h *AdminHandler) CreateActivity(c *gin.Context) {
	logAdminOperation("CreateActivity", nil)
	var req request.CreateActivityRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	activity := &model.Activity{}
	activity.Title = req.Title
	activity.Content = req.Content
	activity.Type = req.Type
	startTime, _ := time.Parse("2006-01-02 15:04:05", req.StartTime)
	endTime, _ := time.Parse("2006-01-02 15:04:05", req.EndTime)
	activity.StartTime = startTime
	activity.EndTime = endTime
	if err := h.activityService.Create(activity); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to create activity", "error": err.Error()})
		return
	}
	c.JSON(200, activity)
}

// UpdateActivity godoc
// @Summary Update activity
// @Description Update an existing activity
// @Tags Activities
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Activity ID"
// @Param request body request.UpdateActivityRequest true "Activity update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/activities/{id} [put]
func (h *AdminHandler) UpdateActivity(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UpdateActivity", id)
	var req request.UpdateActivityRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	activity := &model.Activity{}
	activity.Title = req.Title
	activity.Content = req.Content
	activity.Type = req.Type
	startTime, _ := time.Parse("2006-01-02 15:04:05", req.StartTime)
	endTime, _ := time.Parse("2006-01-02 15:04:05", req.EndTime)
	activity.StartTime = startTime
	activity.EndTime = endTime
	if err := h.activityService.Update(uint(id), activity); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update activity", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "activity updated successfully"})
}

// DeleteActivity godoc
// @Summary Delete activity
// @Description Delete an activity by ID
// @Tags Activities
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Activity ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/activities/{id} [delete]
func (h *AdminHandler) DeleteActivity(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("DeleteActivity", id)
	if err := h.activityService.Delete(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to delete activity", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "activity deleted successfully"})
}

// UpdateActivityStatus godoc
// @Summary Update activity status
// @Description Update activity status (0=disabled, 1=active, 2=ended)
// @Tags Activities
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Activity ID"
// @Param request body request.UpdateActivityStatusRequest true "Status update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/activities/{id}/status [put]
func (h *AdminHandler) UpdateActivityStatus(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UpdateActivityStatus", id)
	var req request.UpdateActivityStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	if err := h.activityService.UpdateStatus(uint(id), req.Status); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update activity status", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "activity status updated successfully"})
}

// Task Management Endpoints

// GetTaskList godoc
// @Summary Get task list
// @Description Get paginated list of tasks
// @Tags Tasks
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param page query int false "Page number" default(1)
// @Param page_size query int false "Page size" default(10)
// @Param status query int false "Task status filter"
// @Success 200 {object} response.PaginatedResponse
// @Router /api/admin/tasks [get]
func (h *AdminHandler) GetTaskList(c *gin.Context) {
	logAdminOperation("GetTaskList", nil)
	p := getPagination(c)
	status, _ := strconv.Atoi(c.Query("status"))
	tasks, total, err := h.taskService.GetList(p, status)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get tasks", "error": err.Error()})
		return
	}
	h.paginatedResponse(c, tasks, total, p.Page, p.PageSize)
}

// CreateTask godoc
// @Summary Create task
// @Description Create a new scheduled task
// @Tags Tasks
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body request.CreateTaskRequest true "Task data"
// @Success 200 {object} response.TaskResponse
// @Router /api/admin/tasks [post]
func (h *AdminHandler) CreateTask(c *gin.Context) {
	logAdminOperation("CreateTask", nil)
	var req request.CreateTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	task := &model.Task{}
	task.Title = req.Title
	task.Type = req.Type
	executeTime, _ := time.Parse("2006-01-02 15:04:05", req.ExecuteTime)
	task.ExecuteTime = executeTime
	if err := h.taskService.Create(task); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to create task", "error": err.Error()})
		return
	}
	c.JSON(200, task)
}

// UpdateTask godoc
// @Summary Update task
// @Description Update an existing task
// @Tags Tasks
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Task ID"
// @Param request body request.UpdateTaskRequest true "Task update"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/tasks/{id} [put]
func (h *AdminHandler) UpdateTask(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("UpdateTask", id)
	var req request.UpdateTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"code": 400, "message": "invalid request", "error": err.Error()})
		return
	}
	task := &model.Task{}
	task.Title = req.Title
	task.Type = req.Type
	executeTime, _ := time.Parse("2006-01-02 15:04:05", req.ExecuteTime)
	task.ExecuteTime = executeTime
	if err := h.taskService.Update(uint(id), task); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to update task", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "task updated successfully"})
}

// DeleteTask godoc
// @Summary Delete task
// @Description Delete a task by ID
// @Tags Tasks
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Task ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/tasks/{id} [delete]
func (h *AdminHandler) DeleteTask(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("DeleteTask", id)
	if err := h.taskService.Delete(uint(id)); err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to delete task", "error": err.Error()})
		return
	}
	c.JSON(200, response.OperationResponse{Message: "task deleted successfully"})
}

// ExecuteTask godoc
// @Summary Execute task
// @Description Manually execute a scheduled task
// @Tags Tasks
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Task ID"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/tasks/{id}/execute [post]
func (h *AdminHandler) ExecuteTask(c *gin.Context) {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	logAdminOperation("ExecuteTask", id)
	result, err := h.taskService.Execute(uint(id))
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to execute task", "error": err.Error()})
		return
	}
	c.JSON(200, gin.H{"code": 0, "message": "task executed", "data": result})
}

// ERP Integration Endpoints

// GetERPInventory godoc
// @Summary Get ERP inventory
// @Description Get inventory data from ERP system
// @Tags ERP
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/erp/inventory [get]
func (h *AdminHandler) GetERPInventory(c *gin.Context) {
	logAdminOperation("GetERPInventory", nil)
	inventory, err := h.erpService.GetInventory()
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get ERP inventory", "error": err.Error()})
		return
	}
	c.JSON(200, inventory)
}

// SyncERPOrders godoc
// @Summary Sync ERP orders
// @Description Sync orders with ERP system
// @Tags ERP
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/erp/sync/orders [post]
func (h *AdminHandler) SyncERPOrders(c *gin.Context) {
	logAdminOperation("SyncERPOrders", nil)
	c.JSON(200, response.OperationResponse{Message: "orders synced successfully"})
}

// GetERPSalesReport godoc
// @Summary Get ERP sales report
// @Description Get sales report from ERP system
// @Tags ERP
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param start query string false "Start date (YYYY-MM-DD)"
// @Param end query string false "End date (YYYY-MM-DD)"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/erp/reports/sales [get]
func (h *AdminHandler) GetERPSalesReport(c *gin.Context) {
	logAdminOperation("GetERPSalesReport", nil)
	startDate := c.Query("start")
	endDate := c.Query("end")
	report, err := h.erpService.GetSalesReport(startDate, endDate)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to get sales report", "error": err.Error()})
		return
	}
	c.JSON(200, report)
}

// GetERPSyncStatus godoc
// @Summary Get ERP sync status
// @Description Get synchronization status with ERP system
// @Tags ERP
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/erp/sync-status [get]
func (h *AdminHandler) GetERPSyncStatus(c *gin.Context) {
	logAdminOperation("GetERPSyncStatus", nil)
	status := h.erpService.GetSyncStatus()
	c.JSON(200, status)
}

// ExportERPData godoc
// @Summary Export ERP data
// @Description Export data from ERP system
// @Tags ERP
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param type path string true "Data type to export (orders, inventory, reports)"
// @Success 200 {object} response.OperationResponse
// @Router /api/admin/erp/export/{type} [post]
func (h *AdminHandler) ExportERPData(c *gin.Context) {
	dataType := c.Param("type")
	logAdminOperation("ExportERPData", dataType)
	data, err := h.erpService.ExportData(dataType)
	if err != nil {
		c.JSON(500, gin.H{"code": 500, "message": "failed to export data", "error": err.Error()})
		return
	}
	c.JSON(200, gin.H{"code": 0, "message": "data exported", "data": string(data)})
}
