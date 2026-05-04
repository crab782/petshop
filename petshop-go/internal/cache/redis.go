package cache

import (
	"context"
	"fmt"
	"log"
	"sync"
	"time"

	"github.com/redis/go-redis/v9"
)

type RedisConfig struct {
	Addr         string
	Password     string
	DB           int
	PoolSize     int
	MinIdleConns int
	MaxRetries   int
	DialTimeout  time.Duration
	ReadTimeout  time.Duration
	WriteTimeout time.Duration
}

type RedisClient struct {
	client *redis.Client
	config *RedisConfig
	mu     sync.RWMutex
	closed bool
}

var (
	instance *RedisClient
	once     sync.Once
)

func NewRedisClient(config *RedisConfig) *RedisClient {
	once.Do(func() {
		instance = &RedisClient{
			client: createClient(config),
			config: config,
			closed: false,
		}
	})
	return instance
}

func createClient(config *RedisConfig) *redis.Client {
	return redis.NewClient(&redis.Options{
		Addr:         config.Addr,
		Password:     config.Password,
		DB:           config.DB,
		PoolSize:     config.PoolSize,
		MinIdleConns: config.MinIdleConns,
		MaxRetries:   config.MaxRetries,
		DialTimeout:  config.DialTimeout,
		ReadTimeout:  config.ReadTimeout,
		WriteTimeout: config.WriteTimeout,
	})
}

func GetClient() *RedisClient {
	if instance == nil {
		panic("Redis client not initialized, call NewRedisClient first")
	}
	return instance
}

func (r *RedisClient) Ping(ctx context.Context) error {
	r.mu.RLock()
	defer r.mu.RUnlock()

	if r.closed {
		return fmt.Errorf("redis client is closed")
	}

	_, err := r.client.Ping(ctx).Result()
	return err
}

func (r *RedisClient) Get(ctx context.Context, key string) (string, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	if r.closed {
		return "", fmt.Errorf("redis client is closed")
	}

	return r.client.Get(ctx, key).Result()
}

func (r *RedisClient) Set(ctx context.Context, key string, value interface{}, expiration time.Duration) error {
	r.mu.RLock()
	defer r.mu.RUnlock()

	if r.closed {
		return fmt.Errorf("redis client is closed")
	}

	return r.client.Set(ctx, key, value, expiration).Err()
}

func (r *RedisClient) SetNX(ctx context.Context, key string, value interface{}, expiration time.Duration) (bool, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	if r.closed {
		return false, fmt.Errorf("redis client is closed")
	}

	return r.client.SetNX(ctx, key, value, expiration).Result()
}

func (r *RedisClient) Del(ctx context.Context, keys ...string) error {
	r.mu.RLock()
	defer r.mu.RUnlock()

	if r.closed {
		return fmt.Errorf("redis client is closed")
	}

	return r.client.Del(ctx, keys...).Err()
}

func (r *RedisClient) Exists(ctx context.Context, keys ...string) (int64, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	if r.closed {
		return 0, fmt.Errorf("redis client is closed")
	}

	return r.client.Exists(ctx, keys...).Result()
}

func (r *RedisClient) Expire(ctx context.Context, key string, expiration time.Duration) (bool, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	if r.closed {
		return false, fmt.Errorf("redis client is closed")
	}

	return r.client.Expire(ctx, key, expiration).Result()
}

func (r *RedisClient) TTL(ctx context.Context, key string) (time.Duration, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	if r.closed {
		return 0, fmt.Errorf("redis client is closed")
	}

	return r.client.TTL(ctx, key).Result()
}

func (r *RedisClient) Close() error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if r.closed {
		return nil
	}

	r.closed = true
	return r.client.Close()
}

func (r *RedisClient) CloseWithLog() {
	if err := r.Close(); err != nil {
		log.Printf("Error closing Redis client: %v", err)
	}
}

func (r *RedisClient) RetryConnect(ctx context.Context, maxRetries int) error {
	r.mu.RLock()
	closed := r.closed
	r.mu.RUnlock()

	if closed {
		return fmt.Errorf("redis client is closed, cannot retry connection")
	}

	for i := 0; i < maxRetries; i++ {
		if err := r.Ping(ctx); err == nil {
			return nil
		}

		log.Printf("Redis connection attempt %d/%d failed, retrying in 2s...", i+1, maxRetries)
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(2 * time.Second):
		}
	}

	return fmt.Errorf("failed to connect to Redis after %d retries", maxRetries)
}

func (r *RedisClient) Client() *redis.Client {
	return r.client
}
