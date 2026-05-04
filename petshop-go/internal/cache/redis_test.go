package cache

import (
	"context"
	"testing"
	"time"

	"github.com/alicebob/miniredis/v2"
	"github.com/redis/go-redis/v9"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func setupTestRedis(t *testing.T) (*RedisClient, *miniredis.Miniredis) {
	mr, err := miniredis.Run()
	require.NoError(t, err)

	config := &RedisConfig{
		Addr:         mr.Addr(),
		Password:     "",
		DB:           0,
		PoolSize:     10,
		MinIdleConns: 0,
		MaxRetries:   3,
		DialTimeout:  5 * time.Second,
		ReadTimeout:  3 * time.Second,
		WriteTimeout: 3 * time.Second,
	}

	client := &RedisClient{
		client: redis.NewClient(&redis.Options{
			Addr:     mr.Addr(),
			Password: "",
			DB:       0,
		}),
		config: config,
	}

	return client, mr
}

func TestRedisClientPing(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()
	err := client.Ping(ctx)
	assert.NoError(t, err)
}

func TestRedisClientPingClosed(t *testing.T) {
	client, mr := setupTestRedis(t)
	mr.Close()
	client.Close()

	ctx := context.Background()
	err := client.Ping(ctx)
	assert.Error(t, err)
}

func TestRedisClientGet(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()
	mr.Set("testkey", "testvalue")

	val, err := client.Get(ctx, "testkey")
	assert.NoError(t, err)
	assert.Equal(t, "testvalue", val)
}

func TestRedisClientGetNotFound(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()
	val, err := client.Get(ctx, "nonexistent")
	assert.Error(t, err)
	assert.Equal(t, "", val)
}

func TestRedisClientSet(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()
	err := client.Set(ctx, "key1", "value1", time.Hour)
	assert.NoError(t, err)

	val, err := client.Get(ctx, "key1")
	assert.NoError(t, err)
	assert.Equal(t, "value1", val)
}

func TestRedisClientSetNX(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()

	set, err := client.SetNX(ctx, "newkey", "value", time.Hour)
	assert.NoError(t, err)
	assert.True(t, set)

	set, err = client.SetNX(ctx, "newkey", "value2", time.Hour)
	assert.NoError(t, err)
	assert.False(t, set)
}

func TestRedisClientDel(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()
	mr.Set("key1", "value1")
	mr.Set("key2", "value2")

	err := client.Del(ctx, "key1")
	assert.NoError(t, err)

	_, err = client.Get(ctx, "key1")
	assert.Error(t, err)

	val, err := client.Get(ctx, "key2")
	assert.NoError(t, err)
	assert.Equal(t, "value2", val)
}

func TestRedisClientExists(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()
	mr.Set("key1", "value1")
	mr.Set("key2", "value2")

	count, err := client.Exists(ctx, "key1", "key2", "key3")
	assert.NoError(t, err)
	assert.Equal(t, int64(2), count)
}

func TestRedisClientExpire(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()
	mr.Set("key1", "value1")

	ok, err := client.Expire(ctx, "key1", time.Hour)
	assert.NoError(t, err)
	assert.True(t, ok)
}

func TestRedisClientTTL(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()
	mr.Set("key1", "value1")

	ttl, err := client.TTL(ctx, "key1")
	assert.NoError(t, err)
	assert.True(t, ttl > 0)
}

func TestRedisClientTTLNotExists(t *testing.T) {
	client, mr := setupTestRedis(t)
	defer mr.Close()
	defer client.Close()

	ctx := context.Background()

	ttl, err := client.TTL(ctx, "nonexistent")
	assert.NoError(t, err)
	assert.True(t, ttl < 0)
}

func TestRedisClientClose(t *testing.T) {
	client, mr := setupTestRedis(t)
	mr.Close()

	err := client.Close()
	assert.NoError(t, err)
}

func TestRedisClientCloseIdempotent(t *testing.T) {
	client, mr := setupTestRedis(t)
	mr.Close()

	err := client.Close()
	assert.NoError(t, err)

	err = client.Close()
	assert.NoError(t, err)
}

func TestRedisClientGetClosed(t *testing.T) {
	client, mr := setupTestRedis(t)
	mr.Close()
	client.Close()

	ctx := context.Background()
	_, err := client.Get(ctx, "key")
	assert.Error(t, err)
}

func TestRedisClientSetClosed(t *testing.T) {
	client, mr := setupTestRedis(t)
	mr.Close()
	client.Close()

	ctx := context.Background()
	err := client.Set(ctx, "key", "value", time.Hour)
	assert.Error(t, err)
}

func TestRedisClientOperationsAfterReconnect(t *testing.T) {
	client, mr := setupTestRedis(t)
	ctx := context.Background()

	mr.Set("key1", "value1")
	val, err := client.Get(ctx, "key1")
	assert.NoError(t, err)
	assert.Equal(t, "value1", val)

	mr.Close()
	client.Close()

	mr, err = miniredis.Run()
	require.NoError(t, err)
	defer mr.Close()
	defer client.Close()

	client = &RedisClient{
		client: redis.NewClient(&redis.Options{
			Addr: mr.Addr(),
		}),
	}

	mr.Set("key2", "value2")
	val, err = client.Get(ctx, "key2")
	assert.NoError(t, err)
	assert.Equal(t, "value2", val)
}

func TestNewRedisClientConfig(t *testing.T) {
	config := &RedisConfig{
		Addr:         "localhost:6379",
		Password:     "password",
		DB:           1,
		PoolSize:     20,
		MinIdleConns: 5,
		MaxRetries:   5,
		DialTimeout:  10 * time.Second,
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 5 * time.Second,
	}

	assert.Equal(t, "localhost:6379", config.Addr)
	assert.Equal(t, "password", config.Password)
	assert.Equal(t, 1, config.DB)
	assert.Equal(t, 20, config.PoolSize)
	assert.Equal(t, 5, config.MinIdleConns)
	assert.Equal(t, 5, config.MaxRetries)
}
