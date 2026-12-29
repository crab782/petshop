package db

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"petshop-go/internal/config"

	"gorm.io/driver/mysql"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func Open(cfg *config.Config) (*gorm.DB, error) {
	dialect := strings.ToLower(cfg.Database.Dialect)
	switch dialect {
	case "mysql", "":
		return gorm.Open(mysql.Open(cfg.DSN()), &gorm.Config{})
	case "postgres", "postgresql":
		dsn := os.Getenv("PETSHOP_DB_DSN")
		if dsn == "" {
			p := cfg.Database.Postgres
			dsn = fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%d sslmode=%s TimeZone=Local", p.Host, p.Username, p.Password, p.DBName, p.Port, p.SSLMode)
		}
		return gorm.Open(postgres.Open(dsn), &gorm.Config{})
	default:
		return nil, fmt.Errorf("unsupported dialect: %s", cfg.Database.Dialect)
	}
}

// RunSQLDir executes *.sql files in lexical order. It is a simple migration helper.
func RunSQLDir(database *gorm.DB, dir string) error {
	entries, err := os.ReadDir(dir)
	if err != nil {
		if os.IsNotExist(err) {
			return nil
		}
		return err
	}
	names := make([]string, 0, len(entries))
	for _, e := range entries {
		if !e.IsDir() && strings.HasSuffix(e.Name(), ".sql") {
			names = append(names, e.Name())
		}
	}
	sort.Strings(names)
	for _, name := range names {
		b, err := os.ReadFile(filepath.Join(dir, name))
		if err != nil {
			return err
		}
		sql := strings.TrimSpace(string(b))
		if sql == "" {
			continue
		}
		if err := database.Exec(sql).Error; err != nil {
			return fmt.Errorf("migration %s: %w", name, err)
		}
	}
	return nil
}

// WithTransaction runs fn inside a database transaction and rolls back on error.
func WithTransaction(ctx context.Context, db *gorm.DB, fn func(tx *gorm.DB) error) error {
	return db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		return fn(tx)
	})
}