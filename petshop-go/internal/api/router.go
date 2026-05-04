package api

import (
	"context"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"petshop-go/internal/api/handlers"
	"petshop-go/internal/api/middleware"
	"petshop-go/internal/cache"
	"petshop-go/internal/config"
	"petshop-go/internal/security"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type CORSConfig struct {
	AllowedOrigins   []string
	AllowedMethods   []string
	AllowedHeaders   []string
	ExposedHeaders   []string
	AllowCredentials bool
	MaxAge           int
}

func CORSWithConfig(cfg CORSConfig) gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")
		allowed := false

		for _, allowedOrigin := range cfg.AllowedOrigins {
			if allowedOrigin == "*" || allowedOrigin == origin {
				allowed = true
				c.Header("Access-Control-Allow-Origin", origin)
				break
			}
		}

		if !allowed && len(cfg.AllowedOrigins) > 0 && cfg.AllowedOrigins[0] == "*" {
			c.Header("Access-Control-Allow-Origin", "*")
			allowed = true
		}

		if allowed {
			c.Header("Access-Control-Allow-Credentials", strconv.FormatBool(cfg.AllowCredentials))
			c.Header("Access-Control-Allow-Methods", strings.Join(cfg.AllowedMethods, ", "))
			c.Header("Access-Control-Allow-Headers", strings.Join(cfg.AllowedHeaders, ", "))
			c.Header("Access-Control-Expose-Headers", strings.Join(cfg.ExposedHeaders, ", "))
			c.Header("Access-Control-Max-Age", strconv.Itoa(cfg.MaxAge))
		}

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}

func SetupRouter(
	authHandler *handlers.AuthHandler,
	userHandler *handlers.UserHandler,
	merchantHandler *handlers.MerchantHandler,
	adminHandler *handlers.AdminHandler,
	publicHandler *handlers.PublicHandler,
	searchHandler *handlers.SearchHandler,
	jwtManager *security.JWTManager,
	redisClient *cache.RedisClient,
	cfg *config.Config,
) *gin.Engine {
	if cfg.Server.Mode == "release" {
		gin.SetMode(gin.ReleaseMode)
	} else if cfg.Server.Mode == "test" {
		gin.SetMode(gin.TestMode)
	} else {
		gin.SetMode(gin.DebugMode)
	}

	router := gin.New()

	router.Use(middleware.RecoveryLogging())
	router.Use(CORSWithConfig(CORSConfig{
		AllowedOrigins:   cfg.CORS.AllowedOrigins,
		AllowedMethods:   cfg.CORS.AllowedMethods,
		AllowedHeaders:   cfg.CORS.AllowedHeaders,
		ExposedHeaders:   cfg.CORS.ExposedHeaders,
		AllowCredentials: cfg.CORS.AllowCredentials,
		MaxAge:           cfg.CORS.MaxAge,
	}))
	router.Use(middleware.RequestLogging())

	if redisClient != nil && cfg.RateLimit.EnableGlobalLimit {
		rateLimiter := middleware.NewRateLimiter(redisClient.Client(), middleware.RateLimiterConfig{
			RequestsPerMinute: cfg.RateLimit.GlobalLimit.RequestsPerMinute,
			RequestsPerHour:   cfg.RateLimit.GlobalLimit.RequestsPerHour,
			BurstSize:         cfg.RateLimit.GlobalLimit.BurstSize,
		})
		router.Use(rateLimiter.GlobalLimit())
	}

	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "ok",
			"time":    time.Now().Format(time.RFC3339),
			"service": cfg.Server.Name,
		})
	})

	router.GET("/ping", func(c *gin.Context) {
		c.JSON(http.StatusOK, "pong")
	})

	api := router.Group("/api")
	{
		authGroup := api.Group("/auth")
		registerAuthRoutes(authGroup, authHandler, jwtManager)

		userGroup := api.Group("/user")
		userGroup.Use(middleware.JWTAuth(jwtManager))
		registerUserRoutes(userGroup, userHandler)

		merchantGroup := api.Group("/merchant")
		merchantGroup.Use(middleware.JWTAuth(jwtManager))
		merchantGroup.Use(RequireMerchant())
		registerMerchantRoutes(merchantGroup, merchantHandler)

		adminGroup := api.Group("/admin")
		adminGroup.Use(middleware.JWTAuth(jwtManager))
		adminGroup.Use(RequireAdmin())
		registerAdminRoutes(adminGroup, adminHandler)

		publicGroup := api.Group("")
		registerPublicRoutes(publicGroup, publicHandler)

		servicesGroup := api.Group("/services")
		registerServicesRoutes(servicesGroup, publicHandler)

		productsGroup := api.Group("/products")
		registerProductsRoutes(productsGroup, publicHandler)

		merchantsGroup := api.Group("/merchants")
		registerMerchantsRoutes(merchantsGroup, publicHandler)

		announcementsGroup := api.Group("/announcements")
		registerAnnouncementsRoutes(announcementsGroup, publicHandler)

		searchGroup := api.Group("/search")
		registerSearchRoutes(searchGroup, searchHandler, jwtManager)
	}

	return router
}

func RequireMerchant() gin.HandlerFunc {
	return func(c *gin.Context) {
		userCtx, exists := middleware.GetUserContext(c)
		if !exists {
			response.Unauthorized(c, nil, "unauthorized")
			c.Abort()
			return
		}
		if userCtx.Role != security.RoleMerchant {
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

func RequireAdmin() gin.HandlerFunc {
	return func(c *gin.Context) {
		userCtx, exists := middleware.GetUserContext(c)
		if !exists {
			response.Unauthorized(c, nil, "unauthorized")
			c.Abort()
			return
		}
		if userCtx.Role != security.RoleAdmin {
			response.Forbidden(c, "admin access required")
			c.Abort()
			return
		}
		c.Next()
	}
}

func registerAuthRoutes(rg *gin.RouterGroup, authHandler *handlers.AuthHandler, jwtManager *security.JWTManager) {
	auth := rg.Group("/auth")
	{
		auth.POST("/login", authHandler.UserLogin)
		auth.POST("/register", authHandler.UserRegister)
		auth.POST("/merchant/login", authHandler.MerchantLogin)
		auth.POST("/merchant/register", authHandler.MerchantRegister)
		auth.POST("/admin/login", authHandler.AdminLogin)
		auth.POST("/admin/register", authHandler.AdminRegister)

		auth.GET("/userinfo", middleware.JWTAuth(jwtManager), authHandler.GetUserInfo)
		auth.PUT("/userinfo", middleware.JWTAuth(jwtManager), authHandler.UpdateUserInfo)

		auth.POST("/sendVerifyCode", authHandler.SendVerifyCode)
		auth.POST("/resetPassword", authHandler.ResetPassword)
		auth.PUT("/password", middleware.JWTAuth(jwtManager), authHandler.ChangePassword)
		auth.POST("/logout", middleware.JWTAuth(jwtManager), authHandler.Logout)
	}
}

func registerUserRoutes(rg *gin.RouterGroup, userHandler *handlers.UserHandler) {
	user := rg.Group("/user")
	{
		user.GET("/profile", userHandler.GetProfile)
		user.PUT("/profile", userHandler.UpdateProfile)

		user.GET("/home/stats", userHandler.GetHomeStats)
		user.GET("/home/activities", userHandler.GetHomeActivities)

		user.GET("/pets", userHandler.GetPets)
		user.POST("/pets", userHandler.CreatePet)
		user.GET("/pets/:id", userHandler.GetPet)
		user.PUT("/pets/:id", userHandler.UpdatePet)
		user.DELETE("/pets/:id", userHandler.DeletePet)

		user.GET("/appointments", userHandler.GetAppointments)
		user.POST("/appointments", userHandler.CreateAppointment)
		user.GET("/appointments/:id", userHandler.GetAppointment)
		user.PUT("/appointments/:id/cancel", userHandler.CancelAppointment)
		user.GET("/appointments/stats", userHandler.GetAppointmentStats)

		user.GET("/orders", userHandler.GetOrders)
		user.POST("/orders", userHandler.CreateOrder)
		user.GET("/orders/:id", userHandler.GetOrder)
		user.POST("/orders/preview", userHandler.PreviewOrder)
		user.POST("/orders/:id/pay", userHandler.PayOrder)
		user.GET("/orders/:id/pay/status", userHandler.GetPaymentStatus)
		user.PUT("/orders/:id/cancel", userHandler.CancelOrder)
		user.POST("/orders/:id/refund", userHandler.ApplyRefund)
		user.PUT("/orders/:id/confirm", userHandler.ConfirmReceipt)
		user.DELETE("/orders/:id", userHandler.DeleteOrder)
		user.PUT("/orders/batch-cancel", userHandler.BatchCancelOrders)
		user.DELETE("/orders/batch-delete", userHandler.BatchDeleteOrders)

		user.GET("/addresses", userHandler.GetAddresses)
		user.POST("/addresses", userHandler.CreateAddress)
		user.PUT("/addresses/:id", userHandler.UpdateAddress)
		user.DELETE("/addresses/:id", userHandler.DeleteAddress)
		user.PUT("/addresses/:id/default", userHandler.SetDefaultAddress)

		user.GET("/reviews", userHandler.GetReviews)
		user.POST("/reviews", userHandler.CreateReview)
		user.PUT("/reviews/:id", userHandler.UpdateReview)
		user.DELETE("/reviews/:id", userHandler.DeleteReview)

		user.GET("/favorites", userHandler.GetFavoriteMerchants)
		user.POST("/favorites", userHandler.AddFavoriteMerchant)
		user.DELETE("/favorites/:id", userHandler.RemoveFavoriteMerchant)
		user.GET("/favorites/services", userHandler.GetFavoriteServices)
		user.POST("/favorites/services", userHandler.AddFavoriteService)
		user.DELETE("/favorites/services/:id", userHandler.RemoveFavoriteService)
		user.POST("/favorites/products", userHandler.AddFavoriteProduct)
		user.DELETE("/favorites/products/:id", userHandler.RemoveFavoriteProduct)
		user.GET("/favorites/products/:id/check", userHandler.CheckFavoriteProduct)

		user.GET("/notifications", userHandler.GetNotifications)
		user.PUT("/notifications/:id/read", userHandler.MarkNotificationRead)
		user.PUT("/notifications/read-all", userHandler.MarkAllNotificationsRead)
		user.PUT("/notifications/batch-read", userHandler.BatchMarkNotificationsRead)
		user.DELETE("/notifications/:id", userHandler.DeleteNotification)
		user.DELETE("/notifications/batch", userHandler.BatchDeleteNotifications)
		user.GET("/notifications/unread-count", userHandler.GetUnreadNotificationCount)

		user.GET("/cart", userHandler.GetCart)
		user.POST("/cart", userHandler.AddToCart)
		user.PUT("/cart", userHandler.UpdateCart)
		user.DELETE("/cart/:id", userHandler.RemoveCartItem)
		user.DELETE("/cart/batch", userHandler.BatchRemoveCartItems)

		user.GET("/services", userHandler.GetPurchasedServices)
		user.GET("/services/purchased", userHandler.GetPurchasedServices)
		user.GET("/services/:id", userHandler.GetServiceDetail)

		user.GET("/search-history", userHandler.GetSearchHistory)
		user.POST("/search-history", userHandler.SaveSearchHistory)
		user.DELETE("/search-history", userHandler.ClearSearchHistory)
	}
}

func registerMerchantRoutes(rg *gin.RouterGroup, merchantHandler *handlers.MerchantHandler) {
	merchant := rg.Group("/merchant")
	{
		merchant.GET("/profile", merchantHandler.GetMerchantProfile)
		merchant.GET("/info", merchantHandler.GetMerchantInfo)
		merchant.PUT("/profile", merchantHandler.UpdateMerchantProfile)

		merchant.GET("/services", merchantHandler.GetServices)
		merchant.POST("/services", merchantHandler.CreateService)
		merchant.GET("/services/:id", merchantHandler.GetServiceByID)
		merchant.PUT("/services/:id", merchantHandler.UpdateService)
		merchant.DELETE("/services/:id", merchantHandler.DeleteService)
		merchant.PUT("/services/batch/status", merchantHandler.BatchUpdateServiceStatus)
		merchant.DELETE("/services/batch", merchantHandler.BatchDeleteServices)

		merchant.GET("/products", merchantHandler.GetProducts)
		merchant.POST("/products", merchantHandler.CreateProduct)
		merchant.GET("/products/:id", merchantHandler.GetProductByID)
		merchant.PUT("/products/:id", merchantHandler.UpdateProduct)
		merchant.DELETE("/products/:id", merchantHandler.DeleteProduct)
		merchant.GET("/products/paged", merchantHandler.GetProductsPaged)
		merchant.PUT("/products/:id/status", merchantHandler.UpdateProductStatus)
		merchant.PUT("/products/batch/status", merchantHandler.BatchUpdateProductStatus)
		merchant.DELETE("/products/batch", merchantHandler.BatchDeleteProducts)

		merchant.GET("/appointments", merchantHandler.GetAppointments)
		merchant.PUT("/appointments/:id/status", merchantHandler.UpdateAppointmentStatus)
		merchant.GET("/appointments/recent", merchantHandler.GetRecentAppointments)
		merchant.GET("/appointment-stats", merchantHandler.GetAppointmentStats)
		merchant.GET("/appointment-stats/export", merchantHandler.ExportAppointmentStats)

		merchant.GET("/orders", merchantHandler.GetOrders)
		merchant.PUT("/orders/:id/status", merchantHandler.UpdateOrderStatus)
		merchant.GET("/product-orders", merchantHandler.GetProductOrders)
		merchant.PUT("/product-orders/:id/status", merchantHandler.UpdateProductOrderStatus)
		merchant.PUT("/product-orders/:id/logistics", merchantHandler.UpdateProductOrderLogistics)

		merchant.GET("/reviews", merchantHandler.GetReviews)
		merchant.GET("/reviews/statistics", merchantHandler.GetReviewStatistics)
		merchant.GET("/reviews/:id", merchantHandler.GetReviewByID)
		merchant.PUT("/reviews/:id/reply", merchantHandler.ReplyToReview)
		merchant.DELETE("/reviews/:id", merchantHandler.DeleteReview)
		merchant.GET("/reviews/recent", merchantHandler.GetRecentReviews)

		merchant.GET("/categories", merchantHandler.GetCategories)
		merchant.POST("/categories", merchantHandler.CreateCategory)
		merchant.PUT("/categories/:id", merchantHandler.UpdateCategory)
		merchant.DELETE("/categories/:id", merchantHandler.DeleteCategory)
		merchant.PUT("/categories/:id/status", merchantHandler.UpdateCategoryStatus)
		merchant.PUT("/categories/batch/status", merchantHandler.BatchUpdateCategoryStatus)
		merchant.DELETE("/categories/batch", merchantHandler.BatchDeleteCategories)

		merchant.GET("/dashboard", merchantHandler.GetDashboard)
		merchant.GET("/revenue-stats", merchantHandler.GetRevenueStats)
		merchant.GET("/revenue-stats/export", merchantHandler.ExportRevenueStats)

		merchant.GET("/settings", merchantHandler.GetSettings)
		merchant.PUT("/settings", merchantHandler.UpdateSettings)
		merchant.POST("/settings/toggle-status", merchantHandler.ToggleBusinessStatus)

		merchant.POST("/change-password", merchantHandler.ChangePassword)
		merchant.POST("/bind-phone", merchantHandler.BindPhone)
		merchant.POST("/bind-email", merchantHandler.BindEmail)
		merchant.POST("/send-verify-code", merchantHandler.SendVerifyCode)
	}
}

func registerAdminRoutes(rg *gin.RouterGroup, adminHandler *handlers.AdminHandler) {
	admin := rg.Group("/admin")
	{
		dashboard := admin.Group("/dashboard")
		{
			dashboard.GET("", adminHandler.GetDashboardStats)
			dashboard.GET("/pending-merchants", adminHandler.GetPendingMerchants)
		}

		users := admin.Group("/users")
		{
			users.GET("", adminHandler.GetUserList)
			users.DELETE("/:id", adminHandler.DeleteUser)
			users.PUT("/:id/status", adminHandler.UpdateUserStatus)
			users.PUT("/batch/status", adminHandler.BatchUpdateUserStatus)
			users.DELETE("/batch", adminHandler.BatchDeleteUsers)
			users.GET("/recent", adminHandler.GetRecentUsers)
		}

		merchants := admin.Group("/merchants")
		{
			merchants.GET("", adminHandler.GetMerchantList)
			merchants.GET("/:id", adminHandler.GetMerchantDetail)
			merchants.PUT("/:id/status", adminHandler.UpdateMerchantStatus)
			merchants.DELETE("/:id", adminHandler.DeleteMerchant)
			merchants.PUT("/batch/status", adminHandler.BatchUpdateMerchantStatus)
			merchants.DELETE("/batch", adminHandler.BatchDeleteMerchants)
			merchants.GET("/pending", adminHandler.GetPendingMerchantsList)
			merchants.PUT("/:id/audit", adminHandler.AuditMerchant)
		}

		shops := admin.Group("/shops")
		{
			shops.GET("/pending", adminHandler.GetPendingShops)
			shops.PUT("/:id/audit", adminHandler.AuditShop)
		}

		services := admin.Group("/services")
		{
			services.GET("", adminHandler.GetServiceList)
			services.PUT("/:id/status", adminHandler.UpdateServiceStatus)
			services.DELETE("/:id", adminHandler.DeleteService)
			services.PUT("/batch/status", adminHandler.BatchUpdateServiceStatus)
			services.DELETE("/batch", adminHandler.BatchDeleteServices)
		}

		products := admin.Group("/products")
		{
			products.GET("", adminHandler.GetProductList)
			products.GET("/:id", adminHandler.GetProductDetail)
			products.PUT("/:id", adminHandler.UpdateProduct)
			products.PUT("/:id/status", adminHandler.UpdateProductStatus)
			products.DELETE("/:id", adminHandler.DeleteProduct)
			products.PUT("/batch/status", adminHandler.BatchUpdateProductStatus)
			products.DELETE("/batch", adminHandler.BatchDeleteProducts)
		}

		reviews := admin.Group("/reviews")
		{
			reviews.GET("", adminHandler.GetReviewList)
			reviews.GET("/pending", adminHandler.GetPendingReviews)
			reviews.PUT("/:id/audit", adminHandler.AuditReview)
			reviews.PUT("/:id/approve", adminHandler.ApproveReview)
			reviews.PUT("/:id/violation", adminHandler.MarkReviewViolation)
			reviews.DELETE("/:id", adminHandler.DeleteReview)
			reviews.PUT("/batch/status", adminHandler.BatchUpdateReviewStatus)
			reviews.DELETE("/batch", adminHandler.BatchDeleteReviews)
		}

		announcements := admin.Group("/announcements")
		{
			announcements.GET("", adminHandler.GetAnnouncementList)
			announcements.POST("", adminHandler.CreateAnnouncement)
			announcements.PUT("/:id", adminHandler.UpdateAnnouncement)
			announcements.DELETE("/:id", adminHandler.DeleteAnnouncement)
			announcements.PUT("/:id/publish", adminHandler.PublishAnnouncement)
			announcements.PUT("/:id/unpublish", adminHandler.UnpublishAnnouncement)
			announcements.PUT("/batch/publish", adminHandler.BatchPublishAnnouncements)
			announcements.PUT("/batch/unpublish", adminHandler.BatchUnpublishAnnouncements)
			announcements.DELETE("/batch", adminHandler.BatchDeleteAnnouncements)
		}

		system := admin.Group("/system")
		{
			system.GET("/config", adminHandler.GetSystemConfig)
			system.PUT("/config", adminHandler.UpdateSystemConfig)
			system.GET("/settings", adminHandler.GetSystemSettings)
			system.PUT("/settings", adminHandler.UpdateSystemSettings)
			system.GET("/settings/email", adminHandler.GetEmailSettings)
			system.GET("/settings/sms", adminHandler.GetSMSSettings)
			system.GET("/settings/payment", adminHandler.GetPaymentSettings)
			system.GET("/settings/upload", adminHandler.GetUploadSettings)
		}

		activities := admin.Group("/activities")
		{
			activities.GET("", adminHandler.GetActivityList)
			activities.POST("", adminHandler.CreateActivity)
			activities.PUT("/:id", adminHandler.UpdateActivity)
			activities.DELETE("/:id", adminHandler.DeleteActivity)
			activities.PUT("/:id/status", adminHandler.UpdateActivityStatus)
		}

		tasks := admin.Group("/tasks")
		{
			tasks.GET("", adminHandler.GetTaskList)
			tasks.POST("", adminHandler.CreateTask)
			tasks.PUT("/:id", adminHandler.UpdateTask)
			tasks.DELETE("/:id", adminHandler.DeleteTask)
			tasks.POST("/:id/execute", adminHandler.ExecuteTask)
		}

		erp := admin.Group("/erp")
		{
			erp.GET("/inventory", adminHandler.GetERPInventory)
			erp.POST("/sync/orders", adminHandler.SyncERPOrders)
			erp.GET("/reports/sales", adminHandler.GetERPSalesReport)
			erp.GET("/sync-status", adminHandler.GetERPSyncStatus)
			erp.POST("/export/:type", adminHandler.ExportERPData)
		}
	}
}

func registerPublicRoutes(rg *gin.RouterGroup, publicHandler *handlers.PublicHandler) {
	public := rg.Group("/public")
	{
		public.GET("/services", publicHandler.GetAllServices)
		public.GET("/services/:id", publicHandler.GetServiceDetail)
		public.GET("/merchants", publicHandler.GetAllMerchants)
		public.GET("/merchants/:id", publicHandler.GetMerchantDetail)
	}
}

func registerServicesRoutes(rg *gin.RouterGroup, publicHandler *handlers.PublicHandler) {
	rg.GET("", publicHandler.GetServices)
	rg.GET("/:id", publicHandler.GetServiceByID)
	rg.GET("/search", publicHandler.SearchServices)
	rg.GET("/recommended", publicHandler.GetRecommendedServices)
}

func registerProductsRoutes(rg *gin.RouterGroup, publicHandler *handlers.PublicHandler) {
	rg.GET("", publicHandler.GetProducts)
	rg.GET("/:id", publicHandler.GetProductByID)
	rg.GET("/search", publicHandler.SearchProducts)
	rg.GET("/:id/reviews", publicHandler.GetProductReviews)
}

func registerMerchantsRoutes(rg *gin.RouterGroup, publicHandler *handlers.PublicHandler) {
	rg.GET("", publicHandler.GetMerchants)
	rg.GET("/search", publicHandler.SearchMerchants)
	rg.GET("/:id", publicHandler.GetMerchantDetailByID)
	rg.GET("/:id/services", publicHandler.GetMerchantServicesByID)
	rg.GET("/:id/products", publicHandler.GetMerchantProductsByID)
	rg.GET("/:id/reviews", publicHandler.GetMerchantReviewsByID)
	rg.GET("/:id/available-slots", publicHandler.GetAvailableSlotsByID)
}

func registerAnnouncementsRoutes(rg *gin.RouterGroup, publicHandler *handlers.PublicHandler) {
	rg.GET("", publicHandler.GetAnnouncements)
	rg.GET("/:id", publicHandler.GetAnnouncementByID)
}

func registerSearchRoutes(rg *gin.RouterGroup, searchHandler *handlers.SearchHandler, jwtManager *security.JWTManager) {
	rg.GET("/suggestions", searchHandler.GetSearchSuggestions)
	rg.GET("/hot-keywords", searchHandler.GetHotKeywords)
}
