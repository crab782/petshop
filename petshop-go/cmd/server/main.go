package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"petshop-go/internal/api"
	"petshop-go/internal/api/handlers"
	"petshop-go/internal/cache"
	"petshop-go/internal/config"
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/internal/security"
	"petshop-go/internal/service"

	"github.com/gin-gonic/gin"
	"github.com/spf13/viper"
	"go.uber.org/zap"
	"gorm.io/driver/h2"
	"gorm.io/driver/mysql"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func main() {
	cfg, err := initConfig()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	zapLogger, err := initLogger(cfg.Log.Level)
	if err != nil {
		log.Fatalf("Failed to init logger: %v", err)
	}

	db, err := initDatabase(cfg)
	if err != nil {
		zapLogger.Fatal("Failed to connect to database", zap.Error(err))
	}

	redisClient, err := initRedis(cfg)
	if err != nil {
		zapLogger.Warn("Failed to connect to Redis, continuing without cache", zap.Error(err))
		redisClient = nil
	}

	if err := runAutoMigrate(db); err != nil {
		zapLogger.Fatal("Failed to run auto migration", zap.Error(err))
	}
	zapLogger.Info("Database migration completed")

	repositories := initRepositories(db)
	services := initServices(repositories, redisClient, cfg)
	h := initHandlers(services)

	jwtManager := security.NewJWTManager(cfg.JWT.Secret, cfg.JWT.Expiration)

	router := api.SetupRouter(
		h.AuthHandler,
		h.UserHandler,
		h.MerchantHandler,
		h.AdminHandler,
		h.PublicHandler,
		h.SearchHandler,
		jwtManager,
		redisClient,
		cfg,
	)

	server := &http.Server{
		Addr:    cfg.Server.Addr(),
		Handler: router,
	}

	go func() {
		zapLogger.Info("Starting server", zap.String("addr", cfg.Server.Addr()))
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			zapLogger.Fatal("Failed to start server", zap.Error(err))
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	zapLogger.Info("Shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		zapLogger.Error("Server forced to shutdown", zap.Error(err))
	}

	if redisClient != nil {
		if err := redisClient.Close(); err != nil {
			zapLogger.Error("Failed to close Redis connection", zap.Error(err))
		}
	}

	sqlDB, err := db.DB()
	if err == nil {
		if err := sqlDB.Close(); err != nil {
			zapLogger.Error("Failed to close database connection", zap.Error(err))
		}
	}

	zapLogger.Info("Server exited")
}

func initConfig() (*config.Config, error) {
	viper.SetConfigFile("config.yaml")
	viper.SetConfigType("yaml")
	viper.AutomaticEnv()

	if err := viper.ReadInConfig(); err != nil {
		return nil, fmt.Errorf("failed to read config file: %w", err)
	}

	var cfg config.Config
	if err := viper.Unmarshal(&cfg); err != nil {
		return nil, fmt.Errorf("failed to unmarshal config: %w", err)
	}

	return &cfg, nil
}

func initLogger(level string) (*zap.Logger, error) {
	zapLevel := zap.InfoLevel
	switch level {
	case "debug":
		zapLevel = zap.DebugLevel
	case "warn":
		zapLevel = zap.WarnLevel
	case "error":
		zapLevel = zap.ErrorLevel
	}

	cfg := zap.Config{
		Level:            zap.NewAtomicLevelAt(zapLevel),
		Development:      false,
		Encoding:         "json",
		EncoderConfig:    zap.NewProductionEncoderConfig(),
		OutputPaths:      []string{"stdout"},
		ErrorOutputPaths: []string{"stderr"},
	}
	return cfg.Build()
}

func initDatabase(cfg *config.Config) (*gorm.DB, error) {
	var dialector gorm.Dialector

	switch cfg.Database.Dialect {
	case "mysql":
		dsn := cfg.Database.BuildDSN()
		dialector = mysql.Open(dsn)
	case "postgres":
		dsn := cfg.Database.BuildDSN()
		dialector = postgres.Open(dsn)
	case "h2":
		dsn := cfg.Database.BuildDSN()
		dialector = h2.Open(dsn)
	default:
		return nil, fmt.Errorf("unsupported database dialect: %s", cfg.Database.Dialect)
	}

	db, err := gorm.Open(dialector, &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		return nil, err
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, err
	}

	sqlDB.SetMaxIdleConns(cfg.Database.MaxIdleConns)
	sqlDB.SetMaxOpenConns(cfg.Database.MaxOpenConns)
	sqlDB.SetConnMaxLifetime(cfg.Database.ConnMaxLifetime)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := sqlDB.PingContext(ctx); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	return db, nil
}

func initRedis(cfg *config.Config) (*cache.RedisClient, error) {
	redisConfig := &cache.RedisConfig{
		Addr:         cfg.Redis.Addr(),
		Password:     cfg.Redis.Password,
		DB:           cfg.Redis.DB,
		PoolSize:     cfg.Redis.PoolSize,
		MinIdleConns: cfg.Redis.MinIdleConns,
		MaxRetries:   cfg.Redis.MaxRetries,
		DialTimeout:  cfg.Redis.DialTimeout,
		ReadTimeout:  cfg.Redis.ReadTimeout,
		WriteTimeout: cfg.Redis.WriteTimeout,
	}

	client := cache.NewRedisClient(redisConfig)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := client.Ping(ctx); err != nil {
		return nil, fmt.Errorf("failed to ping redis: %w", err)
	}

	return client, nil
}

func runAutoMigrate(db *gorm.DB) error {
	models := []interface{}{
		&model.User{},
		&model.Admin{},
		&model.Merchant{},
		&model.Address{},
		&model.Pet{},
		&model.Service{},
		&model.Product{},
		&model.Category{},
		&model.Appointment{},
		&model.ProductOrder{},
		&model.ProductOrderItem{},
		&model.Cart{},
		&model.Favorite{},
		&model.Review{},
		&model.Notification{},
		&model.SearchHistory{},
		&model.Announcement{},
		&model.Activity{},
		&model.Task{},
	}

	return db.AutoMigrate(models...)
}

type Handlers struct {
	AuthHandler    *handlers.AuthHandler
	UserHandler    *handlers.UserHandler
	MerchantHandler *handlers.MerchantHandler
	AdminHandler   *handlers.AdminHandler
	PublicHandler  *handlers.PublicHandler
	SearchHandler  *handlers.SearchHandler
}

type Repositories struct {
	UserRepo         *repository.UserRepository
	AdminRepo        *repository.AdminRepository
	MerchantRepo     *repository.MerchantRepository
	AddressRepo      *repository.AddressRepository
	PetRepo          *repository.PetRepository
	ServiceRepo      *repository.ServiceRepository
	ProductRepo      *repository.ProductRepository
	CategoryRepo     *repository.CategoryRepository
	AppointmentRepo  *repository.AppointmentRepository
	OrderRepo       *repository.OrderRepository
	CartRepo        *repository.CartRepository
	FavoriteRepo    *repository.FavoriteRepository
	ReviewRepo      *repository.ReviewRepository
	NotificationRepo *repository.NotificationRepository
	SearchHistoryRepo *repository.SearchHistoryRepository
	AnnouncementRepo *repository.AnnouncementRepository
	ActivityRepo     *repository.ActivityRepository
	TaskRepo         *repository.TaskRepository
}

type Services struct {
	AuthService            *service.AuthService
	UserService           *service.UserService
	MerchantService       *service.MerchantService
	AdminService          *service.AdminService
	PublicService         *service.PublicService
	SearchService         *service.SearchService
	AppointmentService    *service.AppointmentService
	OrderService          *service.OrderService
	ServiceManagementService *service.ServiceManagementService
	MerchantProductService   *service.MerchantProductService
	MerchantAppointmentService *service.MerchantAppointmentService
	MerchantOrderService  *service.MerchantOrderService
	MerchantReviewService *service.MerchantReviewService
	CategoryService       *service.CategoryService
	AnnouncementService   *service.AnnouncementService
	ActivityService       *service.ActivityService
	TaskService           *service.TaskService
	ERPService            *service.ERPService
	SystemService         *service.SystemService
}

func initRepositories(db *gorm.DB) *Repositories {
	return &Repositories{
		UserRepo:          repository.NewUserRepository(db),
		AdminRepo:         repository.NewAdminRepository(db),
		MerchantRepo:     repository.NewMerchantRepository(db),
		AddressRepo:      repository.NewAddressRepository(db),
		PetRepo:          repository.NewPetRepository(db),
		ServiceRepo:      repository.NewServiceRepository(db),
		ProductRepo:      repository.NewProductRepository(db),
		CategoryRepo:     repository.NewCategoryRepository(db),
		AppointmentRepo:  repository.NewAppointmentRepository(db),
		OrderRepo:       repository.NewOrderRepository(db),
		CartRepo:        repository.NewCartRepository(db),
		FavoriteRepo:    repository.NewFavoriteRepository(db),
		ReviewRepo:      repository.NewReviewRepository(db),
		NotificationRepo: repository.NewNotificationRepository(db),
		SearchHistoryRepo: repository.NewSearchHistoryRepository(db),
		AnnouncementRepo: repository.NewAnnouncementRepository(db),
		ActivityRepo:     repository.NewActivityRepository(db),
		TaskRepo:         repository.NewTaskRepository(db),
	}
}

func initServices(repos *Repositories, redisClient *cache.RedisClient, cfg *config.Config) *Services {
	jwtManager := security.NewJWTManager(cfg.JWT.Secret, cfg.JWT.Expiration)

	authService := service.NewAuthService(
		repos.UserRepo,
		repos.MerchantRepo,
		repos.AdminRepo,
		jwtManager,
	)

	userService := service.NewUserService(
		repos.UserRepo,
		repos.AddressRepo,
		repos.PetRepo,
		repos.AppointmentRepo,
		repos.OrderRepo,
		repos.CartRepo,
		repos.FavoriteRepo,
		repos.ReviewRepo,
		repos.NotificationRepo,
		repos.SearchHistoryRepo,
	)

	merchantService := service.NewMerchantService(
		repos.MerchantRepo,
		repos.ServiceRepo,
		repos.ProductRepo,
		repos.OrderRepo,
		repos.AppointmentRepo,
		repos.ReviewRepo,
	)

	adminService := service.NewAdminService(
		repos.UserRepo,
		repos.AdminRepo,
		repos.MerchantRepo,
		repos.ServiceRepo,
		repos.ProductRepo,
		repos.ReviewRepo,
		repos.AppointmentRepo,
		repos.OrderRepo,
	)

	publicService := service.NewPublicService(
		repos.ServiceRepo,
		repos.ProductRepo,
		repos.MerchantRepo,
		repos.ReviewRepo,
		repos.AnnouncementRepo,
	)

	searchService := service.NewSearchService(
		repos.SearchHistoryRepo,
		redisClient,
	)

	appointmentService := service.NewAppointmentService(
		repos.AppointmentRepo,
		repos.UserRepo,
		repos.MerchantRepo,
		repos.ServiceRepo,
	)

	orderService := service.NewOrderService(
		repos.OrderRepo,
		repos.UserRepo,
		repos.ProductRepo,
		repos.AddressRepo,
	)

	serviceManagementService := service.NewServiceManagementService(
		repos.ServiceRepo,
		repos.MerchantRepo,
	)

	merchantProductService := service.NewMerchantProductService(
		repos.ProductRepo,
		repos.CategoryRepo,
		repos.MerchantRepo,
	)

	merchantAppointmentService := service.NewMerchantAppointmentService(
		repos.AppointmentRepo,
		repos.MerchantRepo,
	)

	merchantOrderService := service.NewMerchantOrderService(
		repos.OrderRepo,
		repos.ProductRepo,
		repos.MerchantRepo,
	)

	merchantReviewService := service.NewMerchantReviewService(
		repos.ReviewRepo,
		repos.MerchantRepo,
	)

	categoryService := service.NewCategoryService(
		repos.CategoryRepo,
		repos.MerchantRepo,
	)

	announcementService := service.NewAnnouncementService(
		repos.AnnouncementRepo,
	)

	activityService := service.NewActivityService(
		repos.ActivityRepo,
	)

	taskService := service.NewTaskService(
		repos.TaskRepo,
	)

	erpService := service.NewERPService()

	systemService := service.NewSystemService()

	return &Services{
		AuthService:              authService,
		UserService:             userService,
		MerchantService:         merchantService,
		AdminService:            adminService,
		PublicService:           publicService,
		SearchService:           searchService,
		AppointmentService:      appointmentService,
		OrderService:            orderService,
		ServiceManagementService:  serviceManagementService,
		MerchantProductService:    merchantProductService,
		MerchantAppointmentService: merchantAppointmentService,
		MerchantOrderService:     merchantOrderService,
		MerchantReviewService:    merchantReviewService,
		CategoryService:          categoryService,
		AnnouncementService:      announcementService,
		ActivityService:          activityService,
		TaskService:              taskService,
		ERPService:               erpService,
		SystemService:            systemService,
	}
}

func initHandlers(s *Services) *Handlers {
	authHandler := handlers.NewAuthHandler(s.AuthService)

	userHandler := handlers.NewUserHandler(
		s.UserService,
		s.AppointmentService,
		s.OrderService,
	)

	merchantHandler := handlers.NewMerchantHandler(
		s.MerchantService,
		s.ServiceManagementService,
		s.MerchantProductService,
		s.MerchantAppointmentService,
		s.MerchantOrderService,
		s.MerchantReviewService,
		s.CategoryService,
		s.MerchantService.GetRepository(),
		s.AppointmentService.GetRepository(),
		s.OrderService.GetRepository(),
		s.MerchantReviewService.GetRepository(),
		s.MerchantProductService.GetRepository(),
	)

	adminHandler := handlers.NewAdminHandler(
		s.AdminService,
		s.AnnouncementService,
		s.SystemService,
		s.ActivityService,
		s.TaskService,
		s.ERPService,
	)

	publicHandler := handlers.NewPublicHandler(s.PublicService)

	searchHandler := handlers.NewSearchHandler(s.SearchService)

	return &Handlers{
		AuthHandler:     authHandler,
		UserHandler:     userHandler,
		MerchantHandler: merchantHandler,
		AdminHandler:    adminHandler,
		PublicHandler:   publicHandler,
		SearchHandler:   searchHandler,
	}
}
