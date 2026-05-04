package middleware

import (
	"context"
	"fmt"
	"strings"
	"time"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
)

type RateLimiterConfig struct {
	RequestsPerMinute int
	RequestsPerHour   int
	BurstSize         int
}

type RateLimiter struct {
	redisClient *redis.Client
	config      RateLimiterConfig
}

func NewRateLimiter(redisClient *redis.Client, config RateLimiterConfig) *RateLimiter {
	return &RateLimiter{
		redisClient: redisClient,
		config:      config,
	}
}

func (rl *RateLimiter) getClientIP(c *gin.Context) string {
	ip := c.ClientIP()
	if ip == "" {
		ip = c.Request.RemoteAddr
	}
	if idx := strings.LastIndex(ip, ":"); idx != -1 {
		ip = ip[:idx]
	}
	return ip
}

func (rl *RateLimiter) getUserIdentifier(c *gin.Context) string {
	if userCtx, exists := GetUserContext(c); exists {
		return fmt.Sprintf("user:%d", userCtx.UserID)
	}
	return fmt.Sprintf("ip:%s", rl.getClientIP(c))
}

func (rl *RateLimiter) checkMinuteLimit(ctx context.Context, key string) (bool, int, error) {
	pipe := rl.redisClient.Pipeline()
	incrCmd := pipe.Incr(ctx, key+":minute")
	pipe.Expire(ctx, key+":minute", time.Minute)
	_, err := pipe.Exec(ctx)
	if err != nil {
		return false, 0, err
	}

	count := incrCmd.Val()
	return count <= int64(rl.config.RequestsPerMinute), int(count), nil
}

func (rl *RateLimiter) checkHourLimit(ctx context.Context, key string) (bool, int, error) {
	pipe := rl.redisClient.Pipeline()
	incrCmd := pipe.Incr(ctx, key+":hour")
	pipe.Expire(ctx, key+":hour", time.Hour)
	_, err := pipe.Exec(ctx)
	if err != nil {
		return false, 0, err
	}

	count := incrCmd.Val()
	return count <= int64(rl.config.RequestsPerHour), int(count), nil
}

func (rl *RateLimiter) IPBasedLimit() gin.HandlerFunc {
	return func(c *gin.Context) {
		if rl.redisClient == nil {
			c.Next()
			return
		}

		ctx := context.Background()
		ip := rl.getClientIP(c)
		key := fmt.Sprintf("ratelimit:ip:%s", ip)

		allowed, count, err := rl.checkMinuteLimit(ctx, key)
		if err != nil {
			c.Next()
			return
		}

		if !allowed {
			c.Header("X-RateLimit-Limit", fmt.Sprintf("%d", rl.config.RequestsPerMinute))
			c.Header("X-RateLimit-Remaining", "0")
			c.Header("X-RateLimit-Reset", fmt.Sprintf("%d", time.Now().Add(time.Minute).Unix()))
			response.TooManyRequests(c, "rate limit exceeded")
			c.Abort()
			return
		}

		c.Header("X-RateLimit-Limit", fmt.Sprintf("%d", rl.config.RequestsPerMinute))
		c.Header("X-RateLimit-Remaining", fmt.Sprintf("%d", rl.config.RequestsPerMinute-count))
		c.Next()
	}
}

func (rl *RateLimiter) TokenBasedLimit() gin.HandlerFunc {
	return func(c *gin.Context) {
		if rl.redisClient == nil {
			c.Next()
			return
		}

		ctx := context.Background()
		identifier := rl.getUserIdentifier(c)
		key := fmt.Sprintf("ratelimit:token:%s", identifier)

		allowed, count, err := rl.checkMinuteLimit(ctx, key)
		if err != nil {
			c.Next()
			return
		}

		if !allowed {
			c.Header("X-RateLimit-Limit", fmt.Sprintf("%d", rl.config.RequestsPerMinute))
			c.Header("X-RateLimit-Remaining", "0")
			response.TooManyRequests(c, "rate limit exceeded")
			c.Abort()
			return
		}

		_, hourCount, _ := rl.checkHourLimit(ctx, key)

		c.Header("X-RateLimit-Limit", fmt.Sprintf("%d", rl.config.RequestsPerMinute))
		c.Header("X-RateLimit-Remaining", fmt.Sprintf("%d", rl.config.RequestsPerMinute-count))
		c.Header("X-RateLimit-Hour-Limit", fmt.Sprintf("%d", rl.config.RequestsPerHour))
		c.Header("X-RateLimit-Hour-Remaining", fmt.Sprintf("%d", rl.config.RequestsPerHour-hourCount))
		c.Next()
	}
}

func (rl *RateLimiter) GlobalLimit() gin.HandlerFunc {
	return func(c *gin.Context) {
		if rl.redisClient == nil {
			c.Next()
			return
		}

		ctx := context.Background()
		key := "ratelimit:global"

		allowed, count, err := rl.checkMinuteLimit(ctx, key)
		if err != nil {
			c.Next()
			return
		}

		if !allowed {
			c.Header("X-RateLimit-Limit", fmt.Sprintf("%d", rl.config.RequestsPerMinute))
			c.Header("X-RateLimit-Remaining", "0")
			response.TooManyRequests(c, "server rate limit exceeded")
			c.Abort()
			return
		}

		c.Header("X-RateLimit-Limit", fmt.Sprintf("%d", rl.config.RequestsPerMinute))
		c.Header("X-RateLimit-Remaining", fmt.Sprintf("%d", rl.config.RequestsPerMinute-count))
		c.Next()
	}
}

type RateLimitConfig struct {
	IPLimit         RateLimiterConfig
	TokenLimit      RateLimiterConfig
	GlobalLimit     RateLimiterConfig
	EnableIPLimit   bool
	EnableTokenLimit bool
	EnableGlobalLimit bool
}

func DefaultRateLimitConfig() RateLimitConfig {
	return RateLimitConfig{
		IPLimit: RateLimiterConfig{
			RequestsPerMinute: 60,
			RequestsPerHour:   1000,
			BurstSize:         10,
		},
		TokenLimit: RateLimiterConfig{
			RequestsPerMinute: 120,
			RequestsPerHour:   5000,
			BurstSize:         20,
		},
		GlobalLimit: RateLimiterConfig{
			RequestsPerMinute: 1000,
			RequestsPerHour:   10000,
			BurstSize:         100,
		},
		EnableIPLimit:        true,
		EnableTokenLimit:     true,
		EnableGlobalLimit:    false,
	}
}
