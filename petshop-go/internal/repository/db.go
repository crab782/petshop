package repository

import (
	"fmt"
	"time"

	"gorm.io/driver/h2"
	"gorm.io/driver/mysql"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

type DBConfig struct {
	Dialect string
	Host    string
	Port    int
	User    string
	Password string
	DBName   string
	SSLMode  string
}

func NewDBConfig(dialect, host string, port int, user, password, dbname string) *DBConfig {
	return &DBConfig{
		Dialect:  dialect,
		Host:     host,
		Port:     port,
		User:     user,
		Password: password,
		DBName:   dbname,
		SSLMode:  "disable",
	}
}

func BuildMySQLDSN(cfg *DBConfig) string {
	return fmt.Sprintf("%s:%s@tcp(%s:%d)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		cfg.User, cfg.Password, cfg.Host, cfg.Port, cfg.DBName)
}

func BuildPostgreDSN(cfg *DBConfig) string {
	return fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%d sslmode=%s",
		cfg.Host, cfg.User, cfg.Password, cfg.DBName, cfg.Port, cfg.SSLMode)
}

func BuildH2DSN(cfg *DBConfig) string {
	return fmt.Sprintf("file:%s;MODE=MySQL;DATABASE_TO_LOWER=TRUE;CASE_INSENSITIVE_IDENTIFIERS=TRUE",
		cfg.DBName)
}

func NewDB(cfg *DBConfig) (*gorm.DB, error) {
	var dialector gorm.Dialector

	switch cfg.Dialect {
	case "mysql":
		dialector = mysql.Open(BuildMySQLDSN(cfg))
	case "postgres":
		dialector = postgres.Open(BuildPostgreDSN(cfg))
	case "h2":
		dialector = h2.Open(BuildH2DSN(cfg))
	default:
		return nil, fmt.Errorf("unsupported dialect: %s", cfg.Dialect)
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

	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetMaxOpenConns(100)
	sqlDB.SetConnMaxLifetime(time.Hour)

	return db, nil
}

func AutoMigrate(db *gorm.DB, models ...interface{}) error {
	return db.AutoMigrate(models...)
}
