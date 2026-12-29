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

type DatabaseConfig struct {
	Dialect string      `yaml:"dialect"`
	MySQL   MySQLConfig `yaml:"mysql"`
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
				Password: "petshop_dev_pw", DBName: "cg", Charset: "utf8mb4",
			},
		},
		JWT: JWTConfig{
			Secret:     "petshop-default-secret-key-for-jwt-token-generation-and-validation-must-be-at-least-256-bits",
			Expiration: 86400,
		},
		Redis: RedisConfig{
			Host: "localhost", Port: 6380, Password: "petshop_redis_dev_pw", DB: 0,
		},
	}
	if err := yaml.Unmarshal(data, cfg); err != nil {
		return nil, fmt.Errorf("parse config: %w", err)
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
