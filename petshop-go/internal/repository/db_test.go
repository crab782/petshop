package repository

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestNewDBConfig(t *testing.T) {
	tests := []struct {
		name     string
		dialect  string
		host     string
		port     int
		user     string
		password string
		dbname   string
	}{
		{
			name:     "mysql config",
			dialect:  "mysql",
			host:     "localhost",
			port:     3306,
			user:     "root",
			password: "password",
			dbname:   "petshop",
		},
		{
			name:     "postgres config",
			dialect:  "postgres",
			host:     "localhost",
			port:     5432,
			user:     "postgres",
			password: "secret",
			dbname:   "petshop_db",
		},
		{
			name:     "h2 config",
			dialect:  "h2",
			host:     "localhost",
			port:     0,
			user:     "",
			password: "",
			dbname:   "./data/petshop",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			cfg := NewDBConfig(tt.dialect, tt.host, tt.port, tt.user, tt.password, tt.dbname)

			assert.NotNil(t, cfg)
			assert.Equal(t, tt.dialect, cfg.Dialect)
			assert.Equal(t, tt.host, cfg.Host)
			assert.Equal(t, tt.port, cfg.Port)
			assert.Equal(t, tt.user, cfg.User)
			assert.Equal(t, tt.password, cfg.Password)
			assert.Equal(t, tt.dbname, cfg.DBName)
			assert.Equal(t, "disable", cfg.SSLMode)
		})
	}
}

func TestBuildMySQLDSN(t *testing.T) {
	tests := []struct {
		name     string
		cfg      *DBConfig
		expected string
	}{
		{
			name: "standard mysql",
			cfg: &DBConfig{
				Host:     "localhost",
				Port:     3306,
				User:     "root",
				Password: "password",
				DBName:   "petshop",
			},
			expected: "root:password@tcp(localhost:3306)/petshop?charset=utf8mb4&parseTime=True&loc=Local",
		},
		{
			name: "mysql with remote host",
			cfg: &DBConfig{
				Host:     "192.168.1.100",
				Port:     3306,
				User:     "admin",
				Password: "secret123",
				DBName:   "production_db",
			},
			expected: "admin:secret123@tcp(192.168.1.100:3306)/production_db?charset=utf8mb4&parseTime=True&loc=Local",
		},
		{
			name: "mysql with custom port",
			cfg: &DBConfig{
				Host:     "localhost",
				Port:     3307,
				User:     "root",
				Password: "password",
				DBName:   "petshop",
			},
			expected: "root:password@tcp(localhost:3307)/petshop?charset=utf8mb4&parseTime=True&loc=Local",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := BuildMySQLDSN(tt.cfg)
			assert.Equal(t, tt.expected, result)
		})
	}
}

func TestBuildPostgreDSN(t *testing.T) {
	tests := []struct {
		name     string
		cfg      *DBConfig
		expected string
	}{
		{
			name: "standard postgres",
			cfg: &DBConfig{
				Host:     "localhost",
				Port:     5432,
				User:     "postgres",
				Password: "password",
				DBName:   "petshop",
				SSLMode:  "disable",
			},
			expected: "host=localhost user=postgres password=password dbname=petshop port=5432 sslmode=disable",
		},
		{
			name: "postgres with ssl",
			cfg: &DBConfig{
				Host:     "db.example.com",
				Port:     5432,
				User:     "admin",
				Password: "secret",
				DBName:   "production",
				SSLMode:  "require",
			},
			expected: "host=db.example.com user=admin password=secret dbname=production port=5432 sslmode=require",
		},
		{
			name: "postgres with custom port",
			cfg: &DBConfig{
				Host:     "localhost",
				Port:     5433,
				User:     "postgres",
				Password: "password",
				DBName:   "petshop",
				SSLMode:  "disable",
			},
			expected: "host=localhost user=postgres password=password dbname=petshop port=5433 sslmode=disable",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := BuildPostgreDSN(tt.cfg)
			assert.Equal(t, tt.expected, result)
		})
	}
}

func TestBuildH2DSN(t *testing.T) {
	tests := []struct {
		name     string
		cfg      *DBConfig
		expected string
	}{
		{
			name: "standard h2",
			cfg: &DBConfig{
				DBName: "./data/petshop",
			},
			expected: "file:./data/petshop;MODE=MySQL;DATABASE_TO_LOWER=TRUE;CASE_INSENSITIVE_IDENTIFIERS=TRUE",
		},
		{
			name: "h2 memory db",
			cfg: &DBConfig{
				DBName: ":mem:",
			},
			expected: "file::mem:;MODE=MySQL;DATABASE_TO_LOWER=TRUE;CASE_INSENSITIVE_IDENTIFIERS=TRUE",
		},
		{
			name: "h2 with path",
			cfg: &DBConfig{
				DBName: "/var/data/petshop",
			},
			expected: "file:/var/data/petshop;MODE=MySQL;DATABASE_TO_LOWER=TRUE;CASE_INSENSITIVE_IDENTIFIERS=TRUE",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := BuildH2DSN(tt.cfg)
			assert.Equal(t, tt.expected, result)
		})
	}
}

func TestDBConfigFields(t *testing.T) {
	cfg := NewDBConfig("mysql", "localhost", 3306, "root", "password", "testdb")

	assert.Equal(t, "mysql", cfg.Dialect)
	assert.Equal(t, "localhost", cfg.Host)
	assert.Equal(t, 3306, cfg.Port)
	assert.Equal(t, "root", cfg.User)
	assert.Equal(t, "password", cfg.Password)
	assert.Equal(t, "testdb", cfg.DBName)
	assert.Equal(t, "disable", cfg.SSLMode)
}

func TestDSNWithSpecialCharacters(t *testing.T) {
	cfg := &DBConfig{
		Host:     "localhost",
		Port:     3306,
		User:     "user@domain",
		Password: "p@ss!word",
		DBName:   "test_db",
	}

	dsn := BuildMySQLDSN(cfg)
	assert.Contains(t, dsn, "user@domain")
	assert.Contains(t, dsn, "p@ss!word")
}

func TestDSNWithEmptyPassword(t *testing.T) {
	cfg := &DBConfig{
		Host:     "localhost",
		Port:     3306,
		User:     "root",
		Password: "",
		DBName:   "petshop",
	}

	dsn := BuildMySQLDSN(cfg)
	assert.Equal(t, "root:@tcp(localhost:3306)/petshop?charset=utf8mb4&parseTime=True&loc=Local", dsn)
}
