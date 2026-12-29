package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/redis/go-redis/v9"
	"petshop-go/internal/api"
	"petshop-go/internal/api/handler"
	"petshop-go/internal/config"
	dbpkg "petshop-go/internal/db"
	"petshop-go/internal/event"
	"petshop-go/internal/repository"
	"petshop-go/internal/scheduler"
	"petshop-go/internal/security"
	"petshop-go/internal/service"

)

func main() {
	logger := slog.New(slog.NewTextHandler(os.Stdout, nil))

	configPath := os.Getenv("CONFIG_PATH")
	if configPath == "" {
		configPath = "config.yaml"
	}
	cfg, err := config.Load(configPath)
	if err != nil {
		logger.Error("failed to load config", "error", err)
		os.Exit(1)
	}

	db, err := dbpkg.Open(cfg)
	if err != nil {
		logger.Error("failed to connect database", "error", err)
		os.Exit(1)
	}
	if dir := os.Getenv("MIGRATION_DIR"); dir != "" {
		if err := dbpkg.RunSQLDir(db, dir); err != nil {
			logger.Error("migration failed", "error", err)
			os.Exit(1)
		}
	}

	jwtManager := security.NewManager(cfg.JWT.Secret, time.Duration(cfg.JWT.Expiration)*time.Second)
	authRepo := repository.NewAuthRepository(db)
	authService := service.NewAuthService(authRepo, jwtManager, logger)
	authHandler := handler.NewAuthHandler(authService)
	monitorRepo := repository.NewMonitorRepository(db)
	monitorService := service.NewMonitoringService(monitorRepo)
	monitorHandler := handler.NewMonitorHandler(monitorService)
	exceptionService := service.NewExceptionService()
	exceptionHandler := handler.NewExceptionHandler(exceptionService)
	auditService := service.NewAuditService()
	auditHandler := handler.NewAuditHandler(auditService)
	contentService := service.NewContentService()
	contentHandler := handler.NewContentHandler(contentService)
	platformService := service.NewPlatformService()
	platformHandler := handler.NewPlatformHandler(platformService)
	csHandler := handler.NewCSHandler()
	marketingHandler := handler.NewMarketingHandler()
	complianceHandler := handler.NewComplianceHandler()
	orderHubHandler := handler.NewOrderHubHandler()
	predictionHandler := handler.NewPredictionHandler()
	categoryHandler := handler.NewCategoryHandler()
	promotionHandler := handler.NewPromotionHandler()
	workflowHandler := handler.NewWorkflowHandler()
	financeHandler := handler.NewFinanceHandler()
	merchantHandler := handler.NewMerchantHandler()
	pmsHandler := handler.NewPMSHandler()
	crmHandler := handler.NewCRMHandler()
	erpHandler := handler.NewERPHandler()
	oaHandler := handler.NewOAHandler()
	hisHandler := handler.NewHISHandler()
	integrationHandler := handler.NewIntegrationHandler()
	biHandler := handler.NewBIHandler()
	analyticsHandler := handler.NewAnalyticsHandler()
	riskHandler := handler.NewRiskHandler()
	openAPIHandler := handler.NewOpenAPIHandler()
	currencyHandler := handler.NewCurrencyHandler()
	coreRepo := repository.NewCoreRepository(db)
	coreSvc := service.NewCoreService(coreRepo)
	coreHandler := handler.NewCoreHandler(coreSvc)
	uploadHandler := handler.NewUploadHandler()
	wsHandler := handler.NewWSHandler()
	router := api.SetupRouter(authHandler, monitorHandler, exceptionHandler, auditHandler, contentHandler, platformHandler, csHandler, marketingHandler, complianceHandler, orderHubHandler, predictionHandler, categoryHandler, promotionHandler, workflowHandler, financeHandler, merchantHandler, pmsHandler, crmHandler, erpHandler, oaHandler, hisHandler, integrationHandler, biHandler, analyticsHandler, riskHandler, openAPIHandler, currencyHandler, coreHandler, uploadHandler, wsHandler, jwtManager, authRepo, cfg)

	// redis
	rdb := redis.NewClient(&redis.Options{Addr: fmt.Sprintf("%s:%d", cfg.Redis.Host, cfg.Redis.Port), Password: cfg.Redis.Password, DB: cfg.Redis.DB})
	if err := rdb.Ping(context.Background()).Err(); err != nil {
		logger.Warn("redis not available", "err", err)
	}

	// non-HTTP infra
	sched := scheduler.NewScheduler()
	_ = sched.Add("0 0 2 * * *", func() { log.Println("scheduled task tick") })
	sched.Start()
	defer sched.Stop()
	bus := event.NewBus()
	bus.Subscribe("order.completed", func(e event.Event) { log.Println("async event:", e.Name) })
	_ = bus

	addr := fmt.Sprintf("%s:%d", cfg.Server.Host, cfg.Server.Port)
	server := &http.Server{Addr: addr, Handler: router}

	go func() {
		logger.Info("server started", "addr", addr)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			logger.Error("server error", "error", err)
			os.Exit(1)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		logger.Error("graceful shutdown failed", "error", err)
	}
}
