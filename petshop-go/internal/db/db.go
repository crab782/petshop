package db

import (
	"context"
	"fmt"
	"time"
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
		db, err := gorm.Open(mysql.Open(cfg.DSN()), &gorm.Config{})
		if err != nil {
			return nil, err
		}
		sqlDB, err := db.DB()
		if err == nil {
			sqlDB.SetMaxOpenConns(25)
			sqlDB.SetMaxIdleConns(5)
			sqlDB.SetConnMaxLifetime(5 * time.Minute)
		}
		return db, nil
	case "postgres", "postgresql":
		dsn := os.Getenv("PETSHOP_DB_DSN")
		if dsn == "" {
			p := cfg.Database.Postgres
			dsn = fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%d sslmode=%s TimeZone=Local", p.Host, p.Username, p.Password, p.DBName, p.Port, p.SSLMode)
		}
		db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
		if err != nil {
			return nil, err
		}
		sqlDB, err := db.DB()
		if err == nil {
			sqlDB.SetMaxOpenConns(25)
			sqlDB.SetMaxIdleConns(5)
			sqlDB.SetConnMaxLifetime(5 * time.Minute)
		}
		return db, nil
	default:
		return nil, fmt.Errorf("unsupported dialect: %s", cfg.Database.Dialect)
	}
}

// RunSQLDir executes forward V*.sql migrations in lexical order.
// Rollback scripts (R*.sql) are intentionally skipped; they are run manually.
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
		name := e.Name()
		if !e.IsDir() && strings.HasPrefix(name, "V") && strings.HasSuffix(name, ".sql") {
			names = append(names, name)
		}
	}
	sort.Strings(names)
	for _, name := range names {
		b, err := os.ReadFile(filepath.Join(dir, name))
		if err != nil {
			return err
		}
		for _, stmt := range splitSQLStatements(string(b)) {
			if err := database.Exec(stmt).Error; err != nil {
				return fmt.Errorf("migration %s: %w", name, err)
			}
		}
	}
	return nil
}

// splitSQLStatements strips comments and splits a migration file into individual
// statements, so drivers that disallow multiStatements can execute it safely.
func splitSQLStatements(content string) []string {
	content = strings.ReplaceAll(content, "\r\n", "\n")
	var out []string
	var buf strings.Builder
	inLineComment := false
	inBlockComment := false
	inSingleQuote := false
	inBacktick := false
	for i := 0; i < len(content); i++ {
		ch := content[i]
		next := byte(0)
		if i+1 < len(content) {
			next = content[i+1]
		}
		if inLineComment {
			if ch == '\n' {
				inLineComment = false
				buf.WriteByte('\n')
			}
			continue
		}
		if inBlockComment {
			if ch == '*' && next == '/' {
				inBlockComment = false
				i++
			}
			continue
		}
		if inSingleQuote {
			buf.WriteByte(ch)
			if ch == '\\' && i+1 < len(content) {
				i++
				buf.WriteByte(content[i])
			} else if ch == '\'' {
				inSingleQuote = false
			}
			continue
		}
		if inBacktick {
			buf.WriteByte(ch)
			if ch == '`' {
				inBacktick = false
			}
			continue
		}
		switch {
		case ch == '-' && next == '-':
			inLineComment = true
			i++
		case ch == '/' && next == '*':
			inBlockComment = true
			i++
		case ch == '\'':
			inSingleQuote = true
			buf.WriteByte(ch)
		case ch == '`':
			inBacktick = true
			buf.WriteByte(ch)
		case ch == ';':
			if s := strings.TrimSpace(buf.String()); s != "" {
				out = append(out, s)
			}
			buf.Reset()
		default:
			buf.WriteByte(ch)
		}
	}
	if s := strings.TrimSpace(buf.String()); s != "" {
		out = append(out, s)
	}
	return out
}

// WithTransaction runs fn inside a database transaction and rolls back on error.
func WithTransaction(ctx context.Context, db *gorm.DB, fn func(tx *gorm.DB) error) error {
	return db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		return fn(tx)
	})
}