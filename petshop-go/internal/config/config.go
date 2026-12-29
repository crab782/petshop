package config

import (
	"fmt"
	"os"

	"gopkg.in/yaml.v3"
)

type ServerConfig struct {
	Host string `yaml:"host"`
	Port int    `yaml:"port"`
	Mode string `yaml:"mode"`
}

type MySQLConfig struct {
	Host     string `yaml:"host"`
	Port     int    `yaml:"port"`
	Username string `yaml:"username"`
	Password string `yaml:"password"`
	DBName   string `yaml:"dbname"`
	Charset  string `yaml:"charset"`
}

type PostgresConfig struct {
	Host     string `yaml:"host"`
	Port     int    `yaml:"port"`
	Username string `yaml:"username"`
	Password string `yaml:"password"`
	DBName   string `yaml:"dbname"`
	SSLMode  string `yaml:"sslmode"`
}

type DatabaseConfig struct {
	Dialect  string         `yaml:"dialect"`
	MySQL    MySQLConfig    `yaml:"mysql"`
	Postgres PostgresConfig `yaml:"postgres"`
}

type JWTConfig struct {
	Secret     string `yaml:"secret"`
	Expiration int64  `yaml:"expiration"` // seconds
}

type RedisConfig struct {
	Host     string `yaml:"host"`
	Port     int    `yaml:"port"`
	Password string `yaml:"password"`
	DB       int    `yaml:"db"`
}

type Config struct {
	Server   ServerConfig   `yaml:"server"`
	Database DatabaseConfig `yaml:"database"`
	JWT      JWTConfig      `yaml:"jwt"`
	Redis    RedisConfig    `yaml:"redis"`
}

func Load(path string) (*Config, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read config: %w", err)
	}
	cfg := &Config{
		Server: ServerConfig{Host: "0.0.0.0", Port: 8080, Mode: "debug"},
		Database: DatabaseConfig{
			Dialect: "mysql",
			MySQL: MySQLConfig{
				Host: "localhost", Port: 3307, Username: "petshop",
				Password: "", DBName: "cg", Charset: "utf8mb4",
			},
			Postgres: PostgresConfig{
				Host: "localhost", Port: 5432, Username: "petshop",
				Password: "", DBName: "cg", SSLMode: "disable",
			},
		},
		JWT: JWTConfig{
			Secret:     "",
			Expiration: 86400,
		},
		Redis: RedisConfig{
			Host: "localhost", Port: 6380, Password: "", DB: 0,
		},
	}
	if err := yaml.Unmarshal(data, cfg); err != nil {
		return nil, fmt.Errorf("parse config: %w", err)
	}
	// Environment overrides for secrets and runtime mode.
	if v := os.Getenv("PETSHOP_JWT_SECRET"); v != "" {
		cfg.JWT.Secret = v
	}
	if v := os.Getenv("PETSHOP_DB_PASSWORD"); v != "" {
		cfg.Database.MySQL.Password = v
		cfg.Database.Postgres.Password = v
	}
	if v := os.Getenv("PETSHOP_REDIS_PASSWORD"); v != "" {
		cfg.Redis.Password = v
	}
	if v := os.Getenv("PETSHOP_SERVER_MODE"); v != "" {
		cfg.Server.Mode = v
	}
	if cfg.JWT.Secret == "" {
		return nil, fmt.Errorf("jwt secret is required (set PETSHOP_JWT_SECRET or config jwt.secret)")
	}
	return cfg, nil
}

// DSN builds the MySQL connection string. PETSHOP_DB_DSN overrides the file.
func (c *Config) DSN() string {
	if dsn := os.Getenv("PETSHOP_DB_DSN"); dsn != "" {
		return dsn
	}
	m := c.Database.MySQL
	return fmt.Sprintf("%s:%s@tcp(%s:%d)/%s?charset=%s&parseTime=True&loc=Local",
		m.Username, m.Password, m.Host, m.Port, m.DBName, m.Charset)
}
