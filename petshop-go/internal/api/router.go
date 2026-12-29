package api

import (
	"net/http"

	"petshop-go/internal/api/handler"
	"petshop-go/internal/api/middleware"
	"petshop-go/internal/config"
	"petshop-go/internal/repository"
	"petshop-go/internal/security"

	"github.com/gin-gonic/gin"
)

func SetupRouter(
	authHandler *handler.AuthHandler,
	monitorHandler *handler.MonitorHandler,
	exceptionHandler *handler.ExceptionHandler,
	jwtManager *security.Manager,
	repo repository.AuthRepository,
	cfg *config.Config,
) *gin.Engine {
	switch cfg.Server.Mode {
	case "release":
		gin.SetMode(gin.ReleaseMode)
	case "test":
		gin.SetMode(gin.TestMode)
	}

	router := gin.New()
	router.Use(gin.Recovery())

	router.GET("/ping", func(c *gin.Context) {
		c.JSON(http.StatusOK, "pong")
	})

	// ---- Auth module (Java AuthApiController + MerchantAuthController) ----
	auth := router.Group("/api/auth")
	{
		// Public endpoints (see Java SecurityConfig permitAll list).
		auth.POST("/login", authHandler.Login)
		auth.POST("/register", authHandler.Register)
		auth.POST("/logout", authHandler.Logout)
		auth.POST("/sendVerifyCode", authHandler.SendVerifyCode)
		auth.POST("/resetPassword", authHandler.ResetPassword)
		auth.POST("/merchant/login", authHandler.MerchantLogin)
		auth.POST("/merchant/register", authHandler.MerchantRegister)
		auth.POST("/admin/login", authHandler.AdminLogin)
		auth.POST("/admin/register", authHandler.AdminRegister)
		auth.POST("/merchant/staff/login", authHandler.StaffLogin)

		// Authenticated endpoints.
		protected := auth.Group("")
		protected.Use(middleware.JWTAuth(jwtManager, repo))
		{
			protected.GET("/userinfo", authHandler.GetUserInfo)
			protected.PUT("/userinfo", authHandler.UpdateUserInfo)
			protected.PUT("/password", authHandler.ChangePassword)
			protected.GET("/merchant/userinfo", authHandler.MerchantUserInfo)
			protected.POST("/merchant/logout", authHandler.MerchantLogout)
			protected.POST("/merchant/staff/register", authHandler.StaffRegister)
		}
	}

	// ---- Monitor module (Java MonitoringController) ----
	monitor := router.Group("/api/v1/monitoring")
	monitor.Use(middleware.JWTAuth(jwtManager, repo))
	{
		monitor.POST("/alerts", monitorHandler.CreateAlert)
		monitor.POST("/health", monitorHandler.CheckServiceHealth)
		monitor.POST("/anomaly", monitorHandler.DetectAnomaly)
		monitor.GET("/alerts/status/:status", monitorHandler.GetAlertsByStatus)
		monitor.GET("/alerts/:alertId", monitorHandler.GetAlertByID)
		monitor.POST("/alerts/:alertId/notify", monitorHandler.SendAlertNotification)
		monitor.POST("/alerts/:alertId/handle", monitorHandler.HandleAlert)
		monitor.POST("/alerts/:alertId/ignore", monitorHandler.IgnoreAlert)
		monitor.GET("/alerts/statistics", monitorHandler.GetAlertStatistics)
		monitor.GET("/alerts/service/:serviceName", monitorHandler.GetAlertsByServiceName)
		monitor.GET("/alerts/level/:alertLevel", monitorHandler.GetAlertsByAlertLevel)
	}

	// ---- Exception module (Java Exception*Controller) ----
	exc := router.Group("/api/exception")
	exc.Use(middleware.JWTAuth(jwtManager, repo))
	{
		exc.GET("/list", exceptionHandler.List)
		exc.GET("/:id", exceptionHandler.GetDetail)
		exc.POST("/:id/assign", middleware.RequireRoles("admin"), exceptionHandler.Assign)
		exc.POST("/:id/resolve", exceptionHandler.Resolve)
		exc.POST("/:id/close", middleware.RequireRoles("admin"), exceptionHandler.Close)
		exc.POST("/:id/escalate", middleware.RequireRoles("admin"), exceptionHandler.Escalate)
		exc.GET("/pending", exceptionHandler.GetPending)
		exc.GET("/overdue", exceptionHandler.GetOverdue)
		exc.GET("/statistics", exceptionHandler.GetStatistics)
		exc.GET("/:id/progress", exceptionHandler.GetProgress)
		exc.POST("/export", middleware.RequireRoles("admin"), exceptionHandler.Export)

		rule := exc.Group("/rule")
		{
			rule.GET("/:id", exceptionHandler.GetRule)
			rule.GET("/list", exceptionHandler.ListRules)
			rule.GET("/active", exceptionHandler.ActiveRules)
			rule.GET("/:id/statistics", exceptionHandler.RuleStatistics)
			rule.GET("/ranking", exceptionHandler.RuleRanking)
			rule.GET("/:id/versions", exceptionHandler.RuleVersions)
			rule.POST("", exceptionHandler.CreateRule)
			rule.POST("/:id/upgrade", exceptionHandler.UpgradeRule)
			rule.PUT("", exceptionHandler.UpdateRule)
			rule.DELETE("/:id", exceptionHandler.DeleteRule)
		}

		order := exc.Group("/order")
		{
			order.POST("/report", exceptionHandler.ReportOrderException)
			order.POST("/:id/handle", exceptionHandler.HandleOrderException)
			order.POST("/:id/compensate", exceptionHandler.CompensateOrderException)
			order.GET("/statistics", exceptionHandler.OrderStatistics)
			order.GET("/my-exceptions", middleware.RequireRoles("user"), exceptionHandler.MyOrderExceptions)
		}

		audit := exc.Group("/audit-log")
		audit.Use(middleware.RequireRoles("admin"))
		{
			audit.GET("/list", exceptionHandler.AuditLogList)
			audit.GET("/:id", exceptionHandler.AuditLogDetail)
			audit.GET("/sensitive", exceptionHandler.AuditLogSensitive)
			audit.GET("/high-risk", exceptionHandler.AuditLogHighRisk)
			audit.GET("/statistics", exceptionHandler.AuditLogStatistics)
			audit.POST("/export", exceptionHandler.AuditLogExport)
		}
	}

	return router
}
