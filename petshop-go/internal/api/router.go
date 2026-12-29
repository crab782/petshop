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
	auditHandler *handler.AuditHandler,
	contentHandler *handler.ContentHandler,
	platformHandler *handler.PlatformHandler,
	csHandler *handler.CSHandler,
	marketingHandler *handler.MarketingHandler,
	complianceHandler *handler.ComplianceHandler,
	orderHubHandler *handler.OrderHubHandler,
	predictionHandler *handler.PredictionHandler,
	categoryHandler *handler.CategoryHandler,
	promotionHandler *handler.PromotionHandler,
	workflowHandler *handler.WorkflowHandler,
	financeHandler *handler.FinanceHandler,
	merchantHandler *handler.MerchantHandler,
	pmsHandler *handler.PMSHandler,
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

	// ---- Legacy view auth endpoints (security module) ----
	router.POST("/register/user", authHandler.LegacyRegisterUser)
	router.POST("/register/merchant", authHandler.LegacyRegisterMerchant)
	router.POST("/login", authHandler.LegacyLogin)
	router.GET("/logout", authHandler.LegacyLogout)

	// ---- Mobile auth (security module) ----
	mobileAuth := router.Group("/api/mobile/auth")
	{
		mobileAuth.POST("/refresh", authHandler.MobileRefresh)
		protectedMobile := mobileAuth.Group("")
		protectedMobile.Use(middleware.JWTAuth(jwtManager, repo))
		{
			protectedMobile.POST("/login", authHandler.MobileLogin)
			protectedMobile.POST("/wechat", authHandler.MobileWechatLogin)
			protectedMobile.POST("/send-code", authHandler.MobileSendCode)
			protectedMobile.POST("/bind-phone", authHandler.MobileBindPhone)
			protectedMobile.POST("/logout", authHandler.MobileLogout)
			protectedMobile.GET("/user-info", authHandler.MobileGetUserInfo)
			protectedMobile.PUT("/user-info", authHandler.MobileUpdateUserInfo)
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

	// ---- Audit module (Java Audit*Controller) ----
	auditg := router.Group("/api/admin/audit")
	auditg.Use(middleware.JWTAuth(jwtManager, repo))
	auditg.Use(middleware.RequireRoles("admin"))
	{
		// api-log
		apiLog := auditg.Group("/api-log")
		{
			apiLog.GET("/page", auditHandler.ApiLogPage)
			apiLog.GET("/stats", auditHandler.ApiLogStats)
			apiLog.GET("/export", auditHandler.ApiLogExport)
		}
		// dashboard
		dash := auditg.Group("/dashboard")
		{
			dash.GET("/overview", auditHandler.DashboardOverview)
			dash.GET("/stats", auditHandler.DashboardStats)
		}
		// ip-blacklist
		ipb := auditg.Group("/ip-blacklist")
		{
			ipb.GET("/page", auditHandler.IpBlacklistPage)
			ipb.GET("/:id", auditHandler.IpBlacklistDetail)
			ipb.POST("", auditHandler.IpBlacklistAdd)
			ipb.PUT("/:id", auditHandler.IpBlacklistUpdate)
			ipb.DELETE("/:id", auditHandler.IpBlacklistRemove)
			ipb.PUT("/:id/toggle", auditHandler.IpBlacklistToggle)
			ipb.GET("/check/:ip", auditHandler.IpBlacklistCheck)
		}
		// login-log
		loginLog := auditg.Group("/login-log")
		{
			loginLog.GET("/page", auditHandler.LoginLogPage)
			loginLog.GET("/stats", auditHandler.LoginLogStats)
			loginLog.GET("/export", auditHandler.LoginLogExport)
		}
		// operation-log
		opLog := auditg.Group("/operation-log")
		{
			opLog.GET("/page", auditHandler.OperationLogPage)
			opLog.GET("/stats", auditHandler.OperationLogStats)
			opLog.GET("/export", auditHandler.OperationLogExport)
		}
		// rate-limit-config
		rl := auditg.Group("/rate-limit-config")
		{
			rl.GET("/page", auditHandler.RateLimitPage)
			rl.GET("/:id", auditHandler.RateLimitDetail)
			rl.POST("", auditHandler.RateLimitCreate)
			rl.PUT("/:id", auditHandler.RateLimitUpdate)
			rl.DELETE("/:id", auditHandler.RateLimitDelete)
			rl.PUT("/:id/toggle", auditHandler.RateLimitToggle)
			rl.GET("/enabled", auditHandler.RateLimitEnabled)
		}
		// security-alert
		sa := auditg.Group("/security-alert")
		{
			sa.GET("/page", auditHandler.SecurityAlertPage)
			sa.GET("/stats", auditHandler.SecurityAlertStats)
			sa.GET("/:id", auditHandler.SecurityAlertDetail)
			sa.POST("/handle/:id", auditHandler.SecurityAlertHandle)
			sa.POST("/ignore/:id", auditHandler.SecurityAlertIgnore)
			sa.POST("", auditHandler.SecurityAlertCreate)
		}
	}

	// ---- Content module (Java Knowledge* / Kol / Ugc controllers) ----
	ka := router.Group("/api/v1/knowledge/articles")
	{
		ka.GET("/search", contentHandler.SearchArticles)
		ka.GET("/recommend/:petId", contentHandler.RecommendArticles)
		ka.GET("/:id", contentHandler.GetArticle)
		ka.POST("/:id/like", contentHandler.LikeArticle)
		ka.POST("", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin", "merchant"), contentHandler.PublishArticle)
		ka.PUT("/:id", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin", "merchant"), contentHandler.UpdateArticle)
		ka.DELETE("/:id", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin", "merchant"), contentHandler.DeleteArticle)
	}
	kb := router.Group("/api/v1/knowledge-base")
	{
		kb.POST("", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin", "merchant"), contentHandler.KBCreate)
		kb.PUT("/:id", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin", "merchant"), contentHandler.KBUpdate)
		kb.GET("/search", contentHandler.KBSearch)
		kb.GET("/:id", contentHandler.KBGet)
		kb.POST("/:id/submit", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin", "merchant"), contentHandler.KBSubmit)
		kb.POST("/:id/approve", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin"), contentHandler.KBApprove)
		kb.POST("/:id/reject", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin"), contentHandler.KBReject)
		kb.DELETE("/:id", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin", "merchant"), contentHandler.KBDelete)
		kb.POST("/:id/like", contentHandler.KBLike)
	}
	kol := router.Group("/api/v1/kol")
	{
		kol.POST("/collaborations", contentHandler.KolCreate)
		kol.GET("/collaborations/:id/effect", contentHandler.KolEffect)
		kol.POST("/collaborations/:id/settle", contentHandler.KolSettle)
		kol.GET("/collaborations/kol/:kolName", contentHandler.KolByKol)
		kol.GET("/collaborations/merchant/:merchantId", contentHandler.KolByMerchant)
		kol.GET("/collaborations/:id", contentHandler.KolDetail)
		kol.PUT("/collaborations/:id/status", contentHandler.KolStatus)
	}
	ugc := router.Group("/api/v1/ugc/contents")
	{
		ugc.POST("", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("user"), contentHandler.UgcPublish)
		ugc.POST("/:id/interact", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("user"), contentHandler.UgcInteract)
		ugc.POST("/:id/audit", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("admin"), contentHandler.UgcAudit)
		ugc.GET("/user/:userId", contentHandler.UgcByUser)
		ugc.GET("", contentHandler.UgcList)
		ugc.GET("/:id", contentHandler.UgcDetail)
		ugc.DELETE("/:id", middleware.JWTAuth(jwtManager, repo), middleware.RequireRoles("user"), contentHandler.UgcDelete)
	}

	// ---- Platform module (Java platform controllers) ----
	// DataExport (admin)
	de := router.Group("/api/admin/data-export")
	de.Use(middleware.JWTAuth(jwtManager, repo))
	de.Use(middleware.RequireRoles("admin"))
	{
		de.GET("/reviews", platformHandler.ExportReviews)
		de.GET("/services", platformHandler.ExportServices)
		de.GET("/platform-surveys", platformHandler.ExportPlatformSurveys)
		de.GET("/crm-surveys", platformHandler.ExportCrmSurveys)
		de.GET("/appointments", platformHandler.ExportAppointments)
		de.GET("/merchant-details", platformHandler.ExportMerchantDetails)
		de.GET("/products", platformHandler.ExportProducts)
		de.GET("/users", platformHandler.ExportUsers)
		de.GET("/survey-responses", platformHandler.ExportSurveyResponses)
		de.GET("/statistics", platformHandler.ExportStatistics)
	}
	// Config center (public? tests use admin token; endpoints no auth in Java? Actually SecurityConfig may require auth for /api/v1/configs? p0p1 unauth expects 401/403/404. We'll protect with JWTAuth)
	cfgs := router.Group("/api/v1/configs")
	cfgs.Use(middleware.JWTAuth(jwtManager, repo))
	{
		cfgs.POST("", platformHandler.CreateConfig)
		cfgs.PUT("/:id", platformHandler.UpdateConfig)
		cfgs.GET("/:key", platformHandler.GetConfig)
		cfgs.GET("/:key/value", platformHandler.GetConfigValue)
		cfgs.GET("/:key/history", platformHandler.GetConfigHistory)
		cfgs.DELETE("/:id", platformHandler.DeleteConfig)
		cfgs.GET("/module/:module", platformHandler.GetConfigsByModule)
		cfgs.POST("/query", platformHandler.QueryConfigs)
		cfgs.GET("/detail/:id", platformHandler.GetConfigByID)
	}
	// Data statistics
	data := router.Group("/api/admin/data")
	data.Use(middleware.JWTAuth(jwtManager, repo))
	data.Use(middleware.RequireRoles("admin"))
	{
		data.GET("/overview", platformHandler.DataOverview)
		data.GET("/revenue", platformHandler.RevenueStats)
		data.GET("/orders", platformHandler.OrderStats)
		data.GET("/users", platformHandler.UserStats)
		data.GET("/shops", platformHandler.ShopStats)
		data.GET("/products", platformHandler.ProductStats)
		data.POST("/export", platformHandler.ExportData)
		data.GET("/warnings", platformHandler.GetWarnings)
		data.PUT("/warnings/:id/handle", platformHandler.HandleWarning)
		data.GET("/warnings/rules", platformHandler.GetWarningRules)
		data.PUT("/warnings/rules", platformHandler.UpdateWarningRule)
		data.POST("/check/revenue", platformHandler.CheckRevenue)
		data.POST("/check/orders", platformHandler.CheckOrders)
		data.POST("/check/users", platformHandler.CheckUsers)
		data.POST("/check/shops", platformHandler.CheckShops)
		data.POST("/check/products", platformHandler.CheckProducts)
	}
	// Operation
	op := router.Group("/api/admin/operation")
	op.Use(middleware.JWTAuth(jwtManager, repo))
	op.Use(middleware.RequireRoles("admin"))
	{
		op.GET("/users", platformHandler.GetUsers)
		op.POST("/users", platformHandler.CreateUser)
		op.PUT("/users/:id", platformHandler.UpdateUser)
		op.DELETE("/users/:id", platformHandler.DeleteUser)
		op.PUT("/users/:id/status", platformHandler.UpdateUserStatus)
		op.GET("/roles", platformHandler.GetRoles)
		op.POST("/roles", platformHandler.CreateRole)
		op.PUT("/roles/:id", platformHandler.UpdateRole)
		op.DELETE("/roles/:id", platformHandler.DeleteRole)
		op.PUT("/roles/:id/permissions", platformHandler.UpdateRolePermissions)
		op.GET("/permissions", platformHandler.GetPermissions)
		op.GET("/attendance", platformHandler.GetAttendance)
		op.POST("/attendance/clock", platformHandler.ClockAttendance)
		op.GET("/attendance/stats", platformHandler.GetAttendanceStats)
		op.GET("/salary", platformHandler.GetSalary)
		op.POST("/salary/calculate", platformHandler.CalculateSalary)
		op.PUT("/salary/settings", platformHandler.UpdateSalarySettings)
		op.PUT("/salary/:id/pay", platformHandler.PaySalary)
		op.GET("/salary/stats", platformHandler.GetSalaryStats)
		op.GET("/performance", platformHandler.GetPerformance)
		op.POST("/performance/evaluate", platformHandler.EvaluatePerformance)
		op.PUT("/performance/:id/approve", platformHandler.ApprovePerformance)
		op.GET("/performance/kpi", platformHandler.GetKPI)
		op.PUT("/performance/kpi", platformHandler.UpdateKPI)
		op.GET("/performance/stats", platformHandler.GetPerformanceStats)
		// operation users nested
		ou := op.Group("/users")
		{
			ou.GET("/me", platformHandler.GetCurrentUser)
			ou.GET("/:id", platformHandler.GetUserDetail)
		}
	}
	// Platform info/settings/etc
	plat := router.Group("/api/admin/platform")
	plat.Use(middleware.JWTAuth(jwtManager, repo))
	plat.Use(middleware.RequireRoles("admin"))
	{
		plat.GET("/info", platformHandler.GetPlatformInfo)
		plat.PUT("/info", platformHandler.UpdatePlatformInfo)
		plat.POST("/logo/upload", platformHandler.UploadLogo)
		plat.PUT("/status", platformHandler.UpdatePlatformStatus)
		plat.GET("/announcements", platformHandler.GetAnnouncements)
		plat.POST("/announcements", platformHandler.CreateAnnouncement)
		plat.PUT("/announcements/:id", platformHandler.UpdateAnnouncement)
		plat.DELETE("/announcements/:id", platformHandler.DeleteAnnouncement)
		plat.PUT("/announcements/:id/pin", platformHandler.PinAnnouncement)
		plat.PUT("/announcements/:id/publish", platformHandler.PublishAnnouncement)
		plat.GET("/rules", platformHandler.GetRules)
		plat.PUT("/rules/:type", platformHandler.UpdateRule)
		plat.PUT("/rules/:type/publish", platformHandler.PublishRule)
		plat.GET("/settings", platformHandler.GetSettings)
		plat.GET("/settings/:id", platformHandler.GetSetting)
		plat.POST("/settings", platformHandler.CreateSetting)
		plat.PUT("/settings", platformHandler.UpdateSetting)
		plat.DELETE("/settings/:id", platformHandler.DeleteSetting)
		plat.GET("/pricing-rules", platformHandler.GetPricingRules)
		plat.POST("/pricing-rules", platformHandler.CreatePricingRule)
		plat.PUT("/pricing-rules/:id", platformHandler.UpdatePricingRule)
		plat.DELETE("/pricing-rules/:id", platformHandler.DeletePricingRule)
		plat.PUT("/pricing-rules/batch/status", platformHandler.BatchUpdatePricingRuleStatus)
		plat.GET("/promotion-rules", platformHandler.GetPromotionRules)
		plat.POST("/promotion-rules", platformHandler.CreatePromotionRule)
		plat.PUT("/promotion-rules/:id", platformHandler.UpdatePromotionRule)
		plat.DELETE("/promotion-rules/:id", platformHandler.DeletePromotionRule)
		plat.GET("/appointment-rules", platformHandler.GetAppointmentRules)
		plat.PUT("/appointment-rules", platformHandler.UpdateAppointmentRules)
		plat.GET("/transaction-rules", platformHandler.GetTransactionRules)
		plat.PUT("/transaction-rules", platformHandler.UpdateTransactionRules)
	}

	// ---- CS module (Java chatbot/complaint/ticket/workbench) ----
	cs := router.Group("/api/v1")
	cs.Use(middleware.JWTAuth(jwtManager, repo))
	{
		// chatbot
		cs.POST("/chatbot/chat", csHandler.Chat)
		cs.POST("/chatbot/escalate", csHandler.Escalate)
		cs.GET("/chatbot/history", csHandler.History)
		cs.POST("/chatbot/feedback", csHandler.Feedback)
		cs.GET("/chatbot/suggestions", csHandler.Suggestions)
		cs.POST("/chatbot/detect-intent", csHandler.DetectIntent)
		cs.GET("/chatbot/stats", csHandler.Stats)
		// complaints
		cs.POST("/complaints/check/:id", csHandler.CheckEscalation)
		cs.POST("/complaints/escalate", csHandler.EscalateComplaint)
		cs.GET("/complaints/status/:status", csHandler.EscalationsByStatus)
		cs.GET("/complaints/:id/escalations", csHandler.ComplaintEscalations)
		cs.GET("/complaints/escalations/:id", csHandler.EscalationDetail)
		cs.POST("/complaints/escalations/:id/approve", csHandler.ApproveEscalation)
		cs.POST("/complaints/escalations/:id/notify", csHandler.NotifyEscalation)
		cs.POST("/complaints/escalations/check-timeout", csHandler.CheckTimeout)
		cs.GET("/complaints/:id/escalation-count", csHandler.EscalationCount)
		// workbench
		cs.POST("/workbench/login", csHandler.AgentLogin)
		cs.GET("/workbench/pending-sessions/:agentId", csHandler.PendingSessions)
		cs.POST("/workbench/assign", csHandler.AssignSession)
		cs.POST("/workbench/take-over/:sessionId", csHandler.TakeOverSession)
		cs.POST("/workbench/record-call", csHandler.RecordCall)
		cs.POST("/workbench/quality-check", csHandler.QualityCheck)
		cs.GET("/workbench/sessions/:sessionId", csHandler.SessionDetail)
		cs.GET("/workbench/sessions/agent/:agentId", csHandler.SessionsByAgent)
		cs.GET("/workbench/sessions/user/:userId", csHandler.SessionsByUser)
		cs.GET("/workbench/sessions/merchant/:merchantId", csHandler.SessionsByMerchant)
		cs.GET("/workbench/waiting-sessions", csHandler.WaitingSessions)
		cs.GET("/workbench/active-count/:agentId", csHandler.ActiveCount)
		cs.GET("/workbench/statistics/:agentId", csHandler.AgentStatistics)
		cs.POST("/workbench/close/:sessionId", csHandler.CloseSession)
		cs.POST("/workbench/transfer/:sessionId", csHandler.TransferSession)
		// tickets
		cs.POST("/tickets", csHandler.CreateTicket)
		cs.PUT("/tickets/:id/assign", csHandler.AssignTicket)
		cs.PUT("/tickets/:id/status", csHandler.UpdateTicketStatus)
		cs.GET("/tickets/:id", csHandler.GetTicket)
		cs.GET("/tickets/assignee/:assigneeId", csHandler.TicketsByAssignee)
		cs.GET("/tickets/status/:status", csHandler.TicketsByStatus)
		cs.GET("/tickets/merchant", csHandler.TicketsByMerchant)
		cs.GET("/tickets/my", csHandler.MyTickets)
		cs.GET("/tickets/stats", csHandler.TicketStats)
		cs.PUT("/tickets/:id", csHandler.UpdateTicket)
		cs.DELETE("/tickets/:id", csHandler.DeleteTicket)
	}

	// ---- Marketing module ----
	mkt := router.Group("/api")
	mkt.Use(middleware.JWTAuth(jwtManager, repo))
	{
		mkt.POST("/v1/coupons", marketingHandler.CreateCoupon)
		mkt.POST("/v1/coupons/:id/claim", marketingHandler.ClaimCoupon)
		mkt.POST("/v1/coupons/:id/use", marketingHandler.UseCoupon)
		mkt.GET("/v1/coupons/:id/statistics", marketingHandler.CouponStats)
		mkt.GET("/v1/coupons/available", marketingHandler.AvailableCoupons)
		mkt.GET("/v1/coupons/user/:userId", marketingHandler.UserCoupons)
		mkt.GET("/v1/coupons/:id", marketingHandler.GetCoupon)
		mkt.DELETE("/v1/coupons/:id", marketingHandler.DeleteCoupon)
		mkt.PUT("/v1/coupons/:id/status", marketingHandler.UpdateCouponStatus)
		mkt.POST("/v1/membership/levels", marketingHandler.CreateMembershipLevel)
		mkt.GET("/v1/membership/level/:id", marketingHandler.GetMembershipLevel)
		mkt.POST("/v1/membership/points", marketingHandler.AddPoints)
		mkt.GET("/v1/membership/benefits/:id", marketingHandler.MembershipBenefits)
		mkt.GET("/v1/membership/levels", marketingHandler.MembershipLevels)
		mkt.GET("/v1/membership/levels/active", marketingHandler.ActiveMembershipLevels)
		mkt.PUT("/v1/membership/levels/:id", marketingHandler.UpdateMembershipLevel)
		mkt.DELETE("/v1/membership/levels/:id", marketingHandler.DeleteMembershipLevel)
		mkt.GET("/admin/marketing-channels", marketingHandler.ListMarketingChannels)
		mkt.GET("/admin/marketing-channels/search", marketingHandler.SearchMarketingChannels)
		mkt.GET("/admin/marketing-channels/:id", marketingHandler.GetMarketingChannel)
		mkt.POST("/admin/marketing-channels", marketingHandler.CreateMarketingChannel)
		mkt.PUT("/admin/marketing-channels/:id", marketingHandler.UpdateMarketingChannel)
		mkt.DELETE("/admin/marketing-channels/:id", marketingHandler.DeleteMarketingChannel)
		mkt.DELETE("/admin/marketing-channels/batch", marketingHandler.DeleteMarketingChannelsBatch)
		mkt.PUT("/admin/marketing-channels/:id/activate", marketingHandler.ActivateMarketingChannel)
		mkt.PUT("/admin/marketing-channels/:id/deactivate", marketingHandler.DeactivateMarketingChannel)
		mkt.GET("/admin/marketing-channels/:id/stats", marketingHandler.MarketingChannelStats)
		mkt.GET("/admin/marketing-channels/overview", marketingHandler.MarketingChannelOverview)
		mkt.GET("/admin/marketing-channels/stats/date-range", marketingHandler.MarketingChannelStatsDateRange)
		mkt.GET("/admin/marketing-channels/:id/analyze", marketingHandler.AnalyzeMarketingChannel)
	}

	// ---- Compliance module ----
	// compliance base (JWT)
	comp := router.Group("/api/v1/compliance")
	comp.Use(middleware.JWTAuth(jwtManager, repo))
	{
		compAdmin := comp.Group("")
		compAdmin.Use(middleware.RequireRoles("admin"))
		{
			compAdmin.POST("/check", complianceHandler.CheckCompliance)
			compAdmin.POST("/report", complianceHandler.ComplianceReport)
			compAdmin.PUT("/:id", complianceHandler.UpdateCompliance)
		}
		comp.GET("/region/:region", complianceHandler.ComplianceRegion)
	}
	// compliance policies (admin)
	cp := router.Group("/api/admin/operations/compliance-policies")
	cp.Use(middleware.JWTAuth(jwtManager, repo))
	cp.Use(middleware.RequireRoles("admin"))
	{
		cp.GET("", complianceHandler.ListCompliancePolicies)
		cp.GET("/:id", complianceHandler.GetCompliancePolicy)
		cp.POST("", complianceHandler.CreateCompliancePolicy)
		cp.PUT("/:id", complianceHandler.UpdateCompliancePolicy)
		cp.DELETE("/:id", complianceHandler.DeleteCompliancePolicy)
		cp.GET("/type/:type", complianceHandler.CompliancePoliciesByType)
		cp.POST("/:id/publish", complianceHandler.PublishCompliancePolicy)
		cp.GET("/latest/:type", complianceHandler.LatestCompliancePolicy)
		cp.DELETE("/batch", complianceHandler.BatchDeleteCompliancePolicies)
		cp.GET("/consents/user/:userId", complianceHandler.UserComplianceConsents)
		cp.GET("/consents", complianceHandler.AllComplianceConsents)
	}
	// save consent (any authenticated user)
	cp2 := router.Group("/api/admin/operations/compliance-policies")
	cp2.Use(middleware.JWTAuth(jwtManager, repo))
	{
		cp2.POST("/consents", complianceHandler.SaveComplianceConsent)
	}
	// privacy configs (admin)
	pp := router.Group("/api/admin/operations/privacy-configs")
	pp.Use(middleware.JWTAuth(jwtManager, repo))
	pp.Use(middleware.RequireRoles("admin"))
	{
		pp.GET("", complianceHandler.ListPrivacyConfigs)
		pp.GET("/:id", complianceHandler.GetPrivacyConfig)
		pp.GET("/type/:type", complianceHandler.PrivacyConfigsByType)
		pp.GET("/key/:key", complianceHandler.PrivacyConfigByKey)
		pp.POST("", complianceHandler.CreatePrivacyConfig)
		pp.PUT("/:id", complianceHandler.UpdatePrivacyConfig)
		pp.DELETE("/:id", complianceHandler.DeletePrivacyConfig)
		pp.DELETE("/batch", complianceHandler.BatchDeletePrivacyConfigs)
		pp.GET("/consents/user/:userId", complianceHandler.UserPrivacyConsents)
		pp.GET("/consents", complianceHandler.AllPrivacyConsents)
	}
	pp2 := router.Group("/api/admin/operations/privacy-configs")
	pp2.Use(middleware.JWTAuth(jwtManager, repo))
	{
		pp2.POST("/consents", complianceHandler.SavePrivacyConsent)
		pp2.POST("/consents/:id/withdraw", complianceHandler.WithdrawPrivacyConsent)
	}
	// pet compliance (JWT, returns 401)
	pet := router.Group("/api/compliance")
	pet.Use(middleware.JWTAuth(jwtManager, repo))
	{
		pet.POST("/pet-chip", complianceHandler.PetChip)
		pet.GET("/pet-chip/:id", complianceHandler.GetPetChip)
		pet.GET("/pet-chip/code/:code", complianceHandler.GetPetChipByCode)
		pet.PUT("/pet-chip/:id", complianceHandler.UpdatePetChip)
		pet.DELETE("/pet-chip/:id", complianceHandler.DeletePetChip)
		pet.POST("/pet-identity", complianceHandler.CreatePetIdentity)
		pet.GET("/pet-identity/:id", complianceHandler.GetPetIdentity)
		pet.PUT("/pet-identity/:id", complianceHandler.UpdatePetIdentity)
		pet.DELETE("/pet-identity/:id", complianceHandler.DeletePetIdentity)
		pet.GET("/pet-identity/search", complianceHandler.SearchPetIdentity)
		pet.GET("/pet-identity/:id/archive", complianceHandler.PetIdentityArchive)
		pet.PUT("/pet-identity/:id/lost", complianceHandler.PetIdentityLost)
		pet.POST("/pet-immunity", complianceHandler.CreatePetImmunity)
		pet.GET("/pet-immunity/pet/:id", complianceHandler.PetImmunityByPet)
		pet.GET("/pet-immunity/due", complianceHandler.PetImmunityDue)
		pet.PUT("/pet-immunity/:id", complianceHandler.UpdatePetImmunity)
		pet.DELETE("/pet-immunity/:id", complianceHandler.DeletePetImmunity)
	}

	// ---- OrderHub module (escrow) ----
	escrow := router.Group("/api/escrow")
	escrow.Use(middleware.JWTAuth(jwtManager, repo))
	{
		escrow.GET("/account", orderHubHandler.Account)
		escrow.GET("/transactions", orderHubHandler.Transactions)
		escrow.POST("/orders/:id/confirm-receipt", orderHubHandler.ConfirmReceipt)
		escrow.POST("/orders/:id/confirm-completion", orderHubHandler.ConfirmCompletion)
		escrow.POST("/orders/:id/confirm-delivery", orderHubHandler.ConfirmDelivery)
		escrow.GET("/account/stats", orderHubHandler.AccountStats)
	}

	// ---- Prediction module ----
	pred := router.Group("/api/v1/predictions")
	pred.Use(middleware.JWTAuth(jwtManager, repo))
	{
		pred.POST("/inventory", predictionHandler.Inventory)
		pred.POST("/medical-resource", predictionHandler.MedicalResource)
		pred.POST("/supply-demand", predictionHandler.SupplyDemand)
		pred.GET("/replenishment-suggestions/:merchantId", predictionHandler.ReplenishmentSuggestions)
		pred.GET("/inventory-predictions/:merchantId", predictionHandler.InventoryPredictions)
		pred.POST("/refresh/:merchantId", predictionHandler.Refresh)
		pred.GET("/prediction/:id", predictionHandler.GetPrediction)
		pred.PUT("/prediction/:id/accuracy", predictionHandler.UpdateAccuracy)
	}

	// ---- Category module ----
	cat := router.Group("/api")
	cat.Use(middleware.JWTAuth(jwtManager, repo))
	{
		// admin categories (non-permission)
		cat.GET("/admin/categories", categoryHandler.ListCategories)
		cat.GET("/admin/categories/tree", categoryHandler.CategoryTree)
		cat.POST("/admin/categories", categoryHandler.CreateCategory)
		cat.PUT("/admin/categories/:id", categoryHandler.UpdateCategory)
		cat.DELETE("/admin/categories/:id", categoryHandler.DeleteCategory)
		cat.PUT("/admin/categories/:id/toggle", categoryHandler.ToggleCategory)
		cat.PUT("/admin/categories/:id/rules", categoryHandler.UpdateCategoryRules)
		cat.PUT("/admin/categories/batch/sort", categoryHandler.BatchSortCategories)
		// permission-guarded admin endpoints -> 403
		guarded := []string{
			"/admin/category-access-rules",
			"/admin/category-access-rules/category/:id",
			"/admin/category-access-rules/by-type/:type",
			"/admin/category-access-rules/:id",
			"/admin/category-access-rules/:id/toggle",
			"/admin/category-access-rules/batch",
			"/admin/category-access-rules/batch/enable",
			"/admin/category-access-rules/batch/disable",
			"/admin/category-access-rules/validate",
			"/admin/category-access-rules/statistics",
			"/admin/category-logs",
			"/admin/category-logs/:id",
			"/admin/category-logs/export",
			"/admin/category-logs/target/:targetType/:targetId",
			"/admin/category-logs/operator/:operator/:operatorId",
			"/admin/service-categories/:id/children",
			"/admin/service-categories/:id/sort",
			"/admin/service-categories/:id/move",
			"/admin/service-categories/:id/services",
			"/admin/service-categories/import",
			"/admin/service-categories/export",
			"/admin/service-templates",
			"/admin/service-templates/:id",
			"/admin/service-templates/:id/copy",
			"/admin/service-templates/:id/toggle",
			"/admin/service-templates/:id/usage-stats",
		}
		for _, p := range guarded {
			cat.GET(p, categoryHandler.Forbidden)
			cat.POST(p, categoryHandler.Forbidden)
			cat.PUT(p, categoryHandler.Forbidden)
			cat.DELETE(p, categoryHandler.Forbidden)
		}
		// merchant endpoints
		cat.GET("/merchant/service-templates/available", categoryHandler.MerchantQualificationsForbidden)
		cat.POST("/merchant/service-templates/:id/apply", categoryHandler.MerchantQualificationsForbidden)
		cat.GET("/merchant/category-access-rules/my-qualifications", categoryHandler.MerchantQualificationsForbidden)
		cat.GET("/merchant/category-access-rules/qualifications/:id", categoryHandler.MerchantQualificationsForbidden)
		cat.POST("/merchant/category-access-rules/validate", categoryHandler.MerchantQualificationsForbidden)
		cat.GET("/merchant/category-access-rules/requirements/:id", categoryHandler.MerchantRequirements)
	}

	// ---- Promotion module ----
	promo := router.Group("/api")
	promo.Use(middleware.JWTAuth(jwtManager, repo))
	{
		// flash sales
		promo.GET("/admin/flash-sales", promotionHandler.ListFlashSales)
		promo.GET("/admin/flash-sales/search", promotionHandler.SearchFlashSales)
		promo.GET("/admin/flash-sales/active", promotionHandler.ActiveFlashSales)
		promo.GET("/admin/flash-sales/:id", promotionHandler.GetFlashSale)
		promo.POST("/admin/flash-sales", promotionHandler.CreateFlashSale)
		promo.PUT("/admin/flash-sales/:id", promotionHandler.UpdateFlashSale)
		promo.DELETE("/admin/flash-sales/:id", promotionHandler.DeleteFlashSale)
		promo.DELETE("/admin/flash-sales/batch", promotionHandler.BatchDeleteFlashSales)
		promo.PUT("/admin/flash-sales/:id/start", promotionHandler.StartFlashSale)
		promo.PUT("/admin/flash-sales/:id/end", promotionHandler.EndFlashSale)
		promo.POST("/admin/flash-sales/:id/order", promotionHandler.OrderFlashSale)
		promo.GET("/admin/flash-sales/:id/orders", promotionHandler.FlashSaleOrders)
		promo.GET("/admin/flash-sales/:id/stats", promotionHandler.FlashSaleStats)
		promo.GET("/admin/flash-sales/user/:userId/history", promotionHandler.FlashSaleHistory)
		// group buying
		promo.GET("/admin/group-buying", promotionHandler.ListGroupBuying)
		promo.GET("/admin/group-buying/search", promotionHandler.SearchGroupBuying)
		promo.GET("/admin/group-buying/:id", promotionHandler.GetGroupBuying)
		promo.POST("/admin/group-buying", promotionHandler.CreateGroupBuying)
		promo.PUT("/admin/group-buying/:id", promotionHandler.UpdateGroupBuying)
		promo.DELETE("/admin/group-buying/:id", promotionHandler.DeleteGroupBuying)
		promo.DELETE("/admin/group-buying/batch", promotionHandler.BatchDeleteGroupBuying)
		promo.PUT("/admin/group-buying/:id/start", promotionHandler.StartGroupBuying)
		promo.PUT("/admin/group-buying/:id/end", promotionHandler.EndGroupBuying)
		promo.POST("/admin/group-buying/:id/join", promotionHandler.JoinGroupBuying)
		promo.GET("/admin/group-buying/:id/orders", promotionHandler.GroupBuyingOrders)
		promo.GET("/admin/group-buying/:id/stats", promotionHandler.GroupBuyingStats)
		promo.GET("/admin/group-buying/user/:userId/history", promotionHandler.GroupBuyingHistory)
		// full reduction
		promo.GET("/promotion/full-reduction", promotionHandler.ListFullReduction)
		promo.GET("/promotion/full-reduction/:id", promotionHandler.GetFullReduction)
		promo.POST("/promotion/full-reduction", promotionHandler.CreateFullReduction)
		promo.PUT("/promotion/full-reduction/:id", promotionHandler.UpdateFullReduction)
		promo.DELETE("/promotion/full-reduction/:id", promotionHandler.DeleteFullReduction)
		promo.POST("/promotion/full-reduction/:id/start", promotionHandler.StartFullReduction)
		promo.POST("/promotion/full-reduction/:id/end", promotionHandler.EndFullReduction)
		promo.POST("/promotion/full-reduction/check", promotionHandler.CheckFullReduction)
		promo.POST("/promotion/full-reduction/calculate", promotionHandler.CalculateFullReduction)
	}

	// ---- Workflow module ----
	wf := router.Group("/api")
	wf.Use(middleware.JWTAuth(jwtManager, repo))
	{
		wf.POST("/workflow/definitions", workflowHandler.CreateDefinition)
		wf.GET("/workflow/definitions/:id", workflowHandler.GetDefinition)
		wf.GET("/workflow/definitions", workflowHandler.ListDefinitions)
		wf.POST("/workflow/definitions/:id/suspend", workflowHandler.SuspendDefinition)
		wf.POST("/workflow/definitions/:id/activate", workflowHandler.ActivateDefinition)
		wf.DELETE("/workflow/definitions/:id", workflowHandler.DeleteDefinition)
		wf.GET("/workflow/definitions/:id/export", workflowHandler.ExportDefinition)
		wf.POST("/workflow/instances", workflowHandler.StartInstance)
		wf.GET("/workflow/instances/:id", workflowHandler.GetInstance)
		wf.GET("/workflow/instances", workflowHandler.ListInstances)
		wf.POST("/workflow/instances/:id/suspend", workflowHandler.SuspendInstance)
		wf.POST("/workflow/instances/:id/activate", workflowHandler.ActivateInstance)
		wf.POST("/workflow/instances/:id/terminate", workflowHandler.TerminateInstance)
		wf.GET("/workflow/instances/:id/diagram", workflowHandler.DiagramInstance)
		wf.GET("/workflow/tasks/:id", workflowHandler.GetTask)
		wf.GET("/workflow/tasks/my", workflowHandler.MyTasks)
		wf.POST("/workflow/tasks/:id/complete", workflowHandler.CompleteTask)
		wf.POST("/workflow/tasks/:id/claim", workflowHandler.ClaimTask)
		wf.POST("/workflow/tasks/:id/transfer", workflowHandler.TransferTask)
		wf.POST("/workflow/tasks/:id/delegate", workflowHandler.DelegateTask)
		wf.GET("/workflow/tasks/:id/comments", workflowHandler.ListComments)
		wf.POST("/workflow/tasks/:id/comments", workflowHandler.AddComment)
		wf.GET("/workflow/monitor/:id", workflowHandler.Monitor)
		// approvals
		wf.POST("/v1/approvals", workflowHandler.CreateApproval)
		wf.POST("/v1/approvals/:id/approve", workflowHandler.ApproveApproval)
		wf.POST("/v1/approvals/:id/reject", workflowHandler.RejectApproval)
		wf.GET("/v1/approvals/:id", workflowHandler.GetApproval)
		wf.GET("/v1/approvals/pending/:id", workflowHandler.PendingApprovals)
		wf.GET("/v1/approvals/:id/history", workflowHandler.ApprovalHistory)
		wf.GET("/v1/approvals/my-applications/:id", workflowHandler.MyApplications)
		wf.POST("/v1/approvals/:id/withdraw", workflowHandler.WithdrawApproval)
		wf.GET("/v1/approvals/pending-count/:id", workflowHandler.PendingCount)
	}

	// ---- Finance module ----
	finance := router.Group("/api")
	finance.Use(middleware.JWTAuth(jwtManager, repo))
	{
		finance.GET("/api/finance/collection/records", financeHandler.Generic)
		finance.POST("/api/finance/collection/record", financeHandler.Generic)
		finance.PUT("/api/finance/collection/record/1", financeHandler.Generic)
		finance.GET("/api/finance/collection/record/1", financeHandler.Generic)
		finance.PUT("/api/finance/collection/record/1/status", financeHandler.Generic)
		finance.PUT("/api/finance/collection/record/1/promised-date", financeHandler.Generic)
		finance.PUT("/api/finance/collection/record/1/assign", financeHandler.Generic)
		finance.GET("/api/finance/collection/user/1", financeHandler.Generic)
		finance.GET("/api/finance/collection/merchant/1", financeHandler.Generic)
		finance.GET("/api/finance/collection/status/1", financeHandler.Generic)
		finance.GET("/api/finance/collection/method/1", financeHandler.Generic)
		finance.GET("/api/finance/collection/loan", financeHandler.Generic)
		finance.GET("/api/finance/collection/collector/1", financeHandler.Generic)
		finance.GET("/api/finance/collection/overdue-days/1", financeHandler.Generic)
		finance.GET("/api/finance/collection/overdue-amount/1", financeHandler.Generic)
		finance.GET("/api/finance/collection/reminders", financeHandler.Generic)
		finance.POST("/api/finance/collection/record/1/send-reminder", financeHandler.Generic)
		finance.GET("/api/finance/collection/statistics", financeHandler.CollectionStatistics)
		finance.GET("/api/finance/collection/user/1/overdue-amount", financeHandler.Generic)
		finance.GET("/api/finance/collection/merchant/1/overdue-amount", financeHandler.Generic)
		finance.DELETE("/api/finance/collection/record/1", financeHandler.Generic)
		finance.DELETE("/api/finance/collection/records", financeHandler.Generic)
		finance.GET("/api/finance/credit/my-score", financeHandler.CreditMyScore)
		finance.POST("/api/finance/credit/assess", financeHandler.Generic)
		finance.GET("/api/finance/credit/1", financeHandler.Generic)
		finance.GET("/api/finance/credit/user/1", financeHandler.Generic)
		finance.GET("/api/finance/credit/merchant/1", financeHandler.Generic)
		finance.GET("/api/finance/credit/level/1", financeHandler.Generic)
		finance.GET("/api/finance/credit/risk/1", financeHandler.Generic)
		finance.GET("/api/finance/credit/time-range", financeHandler.Generic)
		finance.GET("/api/finance/credit/score-below/1", financeHandler.Generic)
		finance.GET("/api/finance/credit/score-range", financeHandler.Generic)
		finance.GET("/api/finance/credit/statistics", financeHandler.Generic)
		finance.GET("/api/finance/credit/calculate-score", financeHandler.Generic)
		finance.GET("/api/finance/credit/level-info", financeHandler.Generic)
		finance.DELETE("/api/finance/credit/1", financeHandler.Generic)
		finance.POST("/api/finance/installment/callback/payment", financeHandler.Generic)
		finance.POST("/api/finance/installment/callback/status", financeHandler.Generic)
		finance.POST("/api/finance/installment/order", financeHandler.Generic)
		finance.GET("/api/finance/installment/order/1", financeHandler.Generic)
		finance.GET("/api/finance/installment/order/my", financeHandler.Generic)
		finance.GET("/api/finance/installment/order/1/repayments", financeHandler.Generic)
		finance.POST("/api/finance/installment/order/1/repay", financeHandler.Generic)
		finance.POST("/api/finance/installment/order/1/cancel", financeHandler.Generic)
		finance.GET("/api/finance/installment/plans", financeHandler.Generic)
		finance.GET("/api/finance/installment/plans/all", financeHandler.Generic)
		finance.GET("/api/finance/installment/plans/1", financeHandler.Generic)
		finance.GET("/api/finance/installment/calculate", financeHandler.Generic)
		finance.GET("/api/finance/installment/repayments/pending", financeHandler.Generic)
		finance.POST("/api/finance/insurance/callback/policy", financeHandler.Generic)
		finance.POST("/api/finance/insurance/callback/claim", financeHandler.Generic)
		finance.POST("/api/finance/insurance/claim", financeHandler.Generic)
		finance.GET("/api/finance/insurance/claim/1", financeHandler.Generic)
		finance.GET("/api/finance/insurance/claim/my", financeHandler.Generic)
		finance.GET("/api/finance/insurance/claim", financeHandler.Generic)
		finance.PUT("/api/finance/insurance/claim/1/audit", financeHandler.Generic)
		finance.PUT("/api/finance/insurance/claim/1/approve", financeHandler.Generic)
		finance.PUT("/api/finance/insurance/claim/1/reject", financeHandler.Generic)
		finance.PUT("/api/finance/insurance/claim/1/paid", financeHandler.Generic)
		finance.GET("/api/finance/insurance/claim/policy/1", financeHandler.Generic)
		finance.POST("/api/finance/insurance/policy", financeHandler.Generic)
		finance.GET("/api/finance/insurance/policy/1", financeHandler.Generic)
		finance.GET("/api/finance/insurance/policy/my", financeHandler.Generic)
		finance.GET("/api/finance/insurance/policy", financeHandler.Generic)
		finance.PUT("/api/finance/insurance/policy/1/cancel", financeHandler.Generic)
		finance.PUT("/api/finance/insurance/policy/1/status", financeHandler.Generic)
		finance.GET("/api/finance/insurance/policy/expiring", financeHandler.Generic)
		finance.POST("/api/finance/insurance/policy/1/sync", financeHandler.Generic)
		finance.GET("/api/finance/insurance/products", financeHandler.Generic)
		finance.GET("/api/finance/insurance/products/1", financeHandler.Generic)
		finance.POST("/api/finance/insurance/products", financeHandler.Generic)
		finance.PUT("/api/finance/insurance/products/1", financeHandler.Generic)
		finance.DELETE("/api/finance/insurance/products/1", financeHandler.Generic)
		finance.PUT("/api/finance/insurance/products/1/enable", financeHandler.Generic)
		finance.PUT("/api/finance/insurance/products/1/disable", financeHandler.Generic)
		finance.GET("/api/finance/insurance/products/type/1", financeHandler.Generic)
		finance.GET("/api/finance/insurance/products/status/1", financeHandler.Generic)
		finance.GET("/api/finance/insurance/products/company/1", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/products", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/products/1", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/products/available", financeHandler.Generic)
		finance.POST("/api/finance/merchant-loan/apply", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/applications", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/applications/1", financeHandler.Generic)
		finance.POST("/api/finance/merchant-loan/applications/1/cancel", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/applications/stats", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/my-loans", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/loans/1", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/loans/1/repayment-plan", financeHandler.Generic)
		finance.POST("/api/finance/merchant-loan/loans/1/repay", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/loans/1/prepayment-calc", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/loans/stats", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/repayments", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/repayments/stats", financeHandler.Generic)
		finance.GET("/api/finance/merchant-loan/loans/1/next-repayment", financeHandler.Generic)
		finance.GET("/api/admin/finance/overview", financeHandler.Overview)
		finance.GET("/api/admin/finance/insurance/stats", financeHandler.Generic)
		finance.GET("/api/admin/finance/installment/stats", financeHandler.Generic)
		finance.GET("/api/admin/finance/merchant-loan/stats", financeHandler.Generic)
		finance.GET("/api/admin/finance/risk/stats", financeHandler.Generic)
		finance.PUT("/api/admin/finance/insurance/product/1/status", financeHandler.Generic)
		finance.PUT("/api/admin/finance/installment/plan/1/status", financeHandler.Generic)
		finance.PUT("/api/admin/finance/merchant-loan/product/1/status", financeHandler.Generic)
		finance.GET("/api/admin/finance/insurance/products", financeHandler.Generic)
		finance.POST("/api/admin/finance/insurance/products", financeHandler.Generic)
		finance.PUT("/api/admin/finance/insurance/products/1", financeHandler.Generic)
		finance.GET("/api/admin/finance/installment/plans", financeHandler.Generic)
		finance.POST("/api/admin/finance/installment/plans", financeHandler.Generic)
		finance.PUT("/api/admin/finance/installment/plans/1", financeHandler.Generic)
		finance.GET("/api/admin/finance/merchant-loan/products", financeHandler.Generic)
		finance.POST("/api/admin/finance/merchant-loan/products", financeHandler.Generic)
		finance.PUT("/api/admin/finance/merchant-loan/products/1", financeHandler.Generic)
		finance.GET("/api/admin/finance/loan-applications", financeHandler.Generic)
		finance.PUT("/api/admin/finance/loan-applications/1/approve", financeHandler.Generic)
		finance.PUT("/api/admin/finance/loan-applications/1/reject", financeHandler.Generic)
		finance.GET("/api/admin/finance/claims", financeHandler.Generic)
		finance.PUT("/api/admin/finance/claims/1/approve", financeHandler.Generic)
		finance.PUT("/api/admin/finance/claims/1/reject", financeHandler.Generic)
		finance.GET("/api/admin/finance/high-risk-users", financeHandler.Generic)
	}

	// ---- Merchant module ----
	merchant := router.Group("/api")
	merchant.Use(middleware.JWTAuth(jwtManager, repo))
	{
		merchant.POST("/api/merchant/application", merchantHandler.Generic)
		merchant.GET("/api/merchant/application/1", merchantHandler.Generic)
		merchant.GET("/api/merchant/application/no/1", merchantHandler.Generic)
		merchant.PUT("/api/merchant/application/1", merchantHandler.Generic)
		merchant.DELETE("/api/merchant/application/1", merchantHandler.Generic)
		merchant.GET("/api/merchant/application/list", merchantHandler.Generic)
		merchant.GET("/api/merchant/application/my", merchantHandler.Generic)
		merchant.POST("/api/merchant/application/1/review", merchantHandler.Generic)
		merchant.POST("/api/merchant/application/batch-review", merchantHandler.Generic)
		merchant.GET("/api/merchant/application/statistics", merchantHandler.Generic)
		merchant.GET("/api/merchant/credit/1", merchantHandler.Generic)
		merchant.GET("/api/merchant/credit/score", merchantHandler.Generic)
		merchant.PUT("/api/merchant/credit/1/adjust", merchantHandler.Generic)
		merchant.GET("/api/merchant/credit/list", merchantHandler.Generic)
		merchant.GET("/api/merchant/credit/statistics", merchantHandler.Generic)
		merchant.GET("/api/merchant/credit/1/logs", merchantHandler.Generic)
		merchant.POST("/api/merchant/kyc/idcard-ocr", merchantHandler.Generic)
		merchant.POST("/api/merchant/kyc/face-recognition", merchantHandler.Generic)
		merchant.POST("/api/merchant/kyc", merchantHandler.Generic)
		merchant.GET("/api/merchant/kyc/1", merchantHandler.Generic)
		merchant.GET("/api/merchant/kyc/merchant/1", merchantHandler.Generic)
		merchant.PUT("/api/merchant/kyc/1/review", merchantHandler.Generic)
		merchant.GET("/api/merchant/kyc/list", merchantHandler.Generic)
		merchant.POST("/api/merchant/qualification/upload", merchantHandler.Generic)
		merchant.POST("/api/merchant/qualification/ocr", merchantHandler.Generic)
		merchant.POST("/api/merchant/qualification", merchantHandler.Generic)
		merchant.GET("/api/merchant/qualification/1", merchantHandler.Generic)
		merchant.PUT("/api/merchant/qualification/1/review", merchantHandler.Generic)
		merchant.GET("/api/merchant/qualification/list", merchantHandler.Generic)
		merchant.GET("/api/merchant/qualification/expiring", merchantHandler.Generic)
		merchant.GET("/api/merchant/tier/1", merchantHandler.Generic)
		merchant.GET("/api/merchant/tier/benefits", merchantHandler.Generic)
		merchant.PUT("/api/merchant/tier/1/adjust", merchantHandler.Generic)
		merchant.GET("/api/merchant/tier/list", merchantHandler.Generic)
		merchant.GET("/api/merchant/tier/statistics", merchantHandler.Generic)
		merchant.GET("/api/merchant/tier/1/logs", merchantHandler.Generic)
	}

	// ---- PMS module ----
	pms := router.Group("/api")
	pms.Use(middleware.JWTAuth(jwtManager, repo))
	{
		pms.GET("/api/merchant/pms/analysis/overview", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/analysis/service-volume", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/analysis/revenue", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/analysis/satisfaction", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/analysis/performance", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/analysis/popularity", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/analysis/trends", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/analysis/export", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/analysis/suggestions", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/analysis/comprehensive", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/appointments", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/appointments/:id", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/appointments", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/appointments/:id", pmsHandler.Handle)
		pms.DELETE("/api/merchant/pms/appointments/:id", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/appointments/:id/confirm", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/appointments/:id/allocate", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/appointments/queue", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/appointments/:id/remind", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/appointments/exceptions", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/appointments/:id/exception", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/appointments/calendar", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/appointments/stats", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-items", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-items/:id", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/service-items", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/service-items/:id", pmsHandler.Handle)
		pms.DELETE("/api/merchant/pms/service-items/:id", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/service-items/batch/status", pmsHandler.Handle)
		pms.DELETE("/api/merchant/pms/service-items/batch", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-processes", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/service-items/:id/processes", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/service-items/:id/standards", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-packages", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/service-packages", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/service-packages/:id", pmsHandler.Handle)
		pms.DELETE("/api/merchant/pms/service-packages/:id", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-records", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/service-records", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-records/:id", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/service-records/:id", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/service-records/:id/feedback", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-records/:id/quality", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/service-records/:id/quality", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-exceptions", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/service-exceptions", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/service-exceptions/:id", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-improvements", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/service-improvements", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/service-improvements/:id", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/service-process/:id/stats", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/technicians", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/technicians/:id", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/technicians", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/technicians/:id", pmsHandler.Handle)
		pms.DELETE("/api/merchant/pms/technicians/:id", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/technicians/:id/skills", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/technicians/:id/skills", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/technicians/schedules", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/technicians/schedules", pmsHandler.Handle)
		pms.DELETE("/api/merchant/pms/technicians/schedules/:id", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/technicians/leaves", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/technicians/leaves", pmsHandler.Handle)
		pms.PUT("/api/merchant/pms/technicians/leaves/:id", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/technicians/trainings", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/technicians/trainings", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/technicians/assessments", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/technicians/assessments", pmsHandler.Handle)
		pms.GET("/api/merchant/pms/technicians/commissions", pmsHandler.Handle)
		pms.POST("/api/merchant/pms/technicians/commissions", pmsHandler.Handle)
		pms.GET("/api/services", pmsHandler.Handle)
		pms.GET("/api/services/:id", pmsHandler.Handle)
		pms.GET("/api/services/search", pmsHandler.Handle)
		pms.GET("/api/services/recommended", pmsHandler.Handle)
		pms.GET("/api/services/by-category/:id", pmsHandler.Handle)
		pms.GET("/api/services/types", pmsHandler.Handle)
		pms.GET("/api/admin/pms/appointment/exceptions", pmsHandler.Handle)
		pms.GET("/api/admin/pms/appointment/exceptions/:id", pmsHandler.Handle)
		pms.POST("/api/admin/pms/appointment/exceptions/:id/handle", pmsHandler.Handle)
		pms.GET("/api/admin/pms/appointment/monitor/realtime", pmsHandler.Handle)
		pms.GET("/api/admin/pms/appointment/monitor/trend", pmsHandler.Handle)
		pms.GET("/api/admin/pms/appointment/monitor/rates", pmsHandler.Handle)
		pms.GET("/api/admin/pms/appointment/overview", pmsHandler.Handle)
		pms.GET("/api/admin/pms/appointment/statistics", pmsHandler.Handle)
		pms.POST("/api/admin/pms/appointment/export", pmsHandler.Handle)
		pms.GET("/api/admin/pms/dashboard/stats", pmsHandler.Handle)
		pms.GET("/api/admin/pms/dashboard/service-items/trend", pmsHandler.Handle)
		pms.GET("/api/admin/pms/dashboard/appointments/trend", pmsHandler.Handle)
		pms.GET("/api/admin/pms/dashboard/revenue/trend", pmsHandler.Handle)
		pms.GET("/api/admin/pms/dashboard/quality/trend", pmsHandler.Handle)
		pms.GET("/api/admin/pms/dashboard/merchant/ranking", pmsHandler.Handle)
		pms.GET("/api/admin/pms/dashboard/notifications", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/suggestions", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/suggestions/:id", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/suggestions/:id/handle", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/suggestions/statistics", pmsHandler.Handle)
		pms.GET("/api/admin/pms/projects", pmsHandler.Handle)
		pms.POST("/api/admin/pms/projects", pmsHandler.Handle)
		pms.GET("/api/admin/pms/projects/:id", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/projects/:id", pmsHandler.Handle)
		pms.DELETE("/api/admin/pms/projects/:id", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/price-guides", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/price-guides", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/service/price-guides/:id", pmsHandler.Handle)
		pms.DELETE("/api/admin/pms/service/price-guides/:id", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/price-guides/statistics", pmsHandler.Handle)
		pms.GET("/api/admin/pms/projects/statistics", pmsHandler.Handle)
		pms.GET("/api/admin/pms/projects/:id/report", pmsHandler.Handle)
		pms.POST("/api/admin/pms/projects/export", pmsHandler.Handle)
		pms.GET("/api/admin/pms/projects/:id/tasks", pmsHandler.Handle)
		pms.POST("/api/admin/pms/projects/:id/tasks", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/projects/tasks/:id", pmsHandler.Handle)
		pms.DELETE("/api/admin/pms/projects/tasks/:id", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/control", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/control/:id", pmsHandler.Handle)
		pms.POST("/api/admin/pms/quality/control", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/quality/control/:id", pmsHandler.Handle)
		pms.DELETE("/api/admin/pms/quality/control/:id", pmsHandler.Handle)
		pms.POST("/api/admin/pms/quality/control/:id/approve", pmsHandler.Handle)
		pms.POST("/api/admin/pms/quality/control/:id/reject", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/control/merchant/:id/summary", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/control/statistics", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/exceptions", pmsHandler.Handle)
		pms.POST("/api/admin/pms/quality/exceptions/:id/handle", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/scores", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/scores/trend", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/scores/ranking", pmsHandler.Handle)
		pms.GET("/api/admin/pms/resources/schedules", pmsHandler.Handle)
		pms.POST("/api/admin/pms/resources/schedules", pmsHandler.Handle)
		pms.GET("/api/admin/pms/resources/available", pmsHandler.Handle)
		pms.GET("/api/admin/pms/resources/utilization", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/reviews", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/reviews/analysis", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/reviews/export", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/audits", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/audits/:id", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/audits/:id/approve", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/audits/:id/reject", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/categories", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/categories", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/service/categories/:id", pmsHandler.Handle)
		pms.DELETE("/api/admin/pms/service/categories/:id", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/service/categories/sort", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/quality/monitor", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/quality/trend", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/quality/alerts", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/standards", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/standards", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/service/standards/:id", pmsHandler.Handle)
		pms.DELETE("/api/admin/pms/service/standards/:id", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/standards/:id/publish", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/standards/:id/archive", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/trainings", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/trainings/:id", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/trainings", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/service/trainings/:id", pmsHandler.Handle)
		pms.DELETE("/api/admin/pms/service/trainings/:id", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/trainings/:id/publish", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/trainings/:id/cancel", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/trainings/:id/participants", pmsHandler.Handle)
		pms.GET("/api/admin/pms/quality/optimizations", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/quality/standards/:id", pmsHandler.Handle)
		pms.GET("/api/admin/pms/training/records", pmsHandler.Handle)
		pms.GET("/api/admin/pms/training/records/:id", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/training/records/:id/score", pmsHandler.Handle)
		pms.PUT("/api/admin/pms/training/records/:id/certificate", pmsHandler.Handle)
		pms.POST("/api/admin/pms/training/records/batch-import", pmsHandler.Handle)
		pms.GET("/api/admin/pms/training/records/merchant/:id", pmsHandler.Handle)
		pms.GET("/api/admin/pms/training/records/participant/:id", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/violations", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/violations/:id", pmsHandler.Handle)
		pms.POST("/api/admin/pms/service/violations/:id/handle", pmsHandler.Handle)
		pms.GET("/api/admin/pms/service/violations/statistics", pmsHandler.Handle)
	}

	return router
}
