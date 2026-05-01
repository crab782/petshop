package com.petshop.monitor;

import com.petshop.util.CacheUtil;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.util.Map;

@Slf4j
@Component
public class RedisCacheMetrics {

    private final CacheUtil cacheUtil;
    private final MeterRegistry meterRegistry;
    private final RedisConnectionFactory connectionFactory;

    public RedisCacheMetrics(CacheUtil cacheUtil, MeterRegistry meterRegistry, RedisConnectionFactory connectionFactory) {
        this.cacheUtil = cacheUtil;
        this.meterRegistry = meterRegistry;
        this.connectionFactory = connectionFactory;
    }

    @PostConstruct
    public void init() {
        registerCacheMetrics();
        registerConnectionMetrics();
        log.info("缓存监控指标注册完成");
    }

    private void registerCacheMetrics() {
        Gauge.builder("cache.keys.count", cacheUtil, this::getKeyCount)
                .description("缓存键总数")
                .tags(java.util.List.of(Tag.of("cache_type", "redis")))
                .register(meterRegistry);

        Gauge.builder("cache.hit.rate", cacheUtil, this::getHitRate)
                .description("缓存命中率（百分比）")
                .tags(java.util.List.of(Tag.of("cache_type", "redis")))
                .register(meterRegistry);

        Gauge.builder("cache.hit.count", cacheUtil, this::getHitCount)
                .description("缓存命中次数")
                .tags(java.util.List.of(Tag.of("cache_type", "redis")))
                .register(meterRegistry);

        Gauge.builder("cache.miss.count", cacheUtil, this::getMissCount)
                .description("缓存未命中次数")
                .tags(java.util.List.of(Tag.of("cache_type", "redis")))
                .register(meterRegistry);
    }

    private void registerConnectionMetrics() {
        Gauge.builder("redis.connection.active", this::getActiveConnections)
                .description("Redis 活跃连接数")
                .tags(java.util.List.of(Tag.of("cache_type", "redis")))
                .register(meterRegistry);
    }

    private double getKeyCount(CacheUtil cacheUtil) {
        try {
            Map<String, Object> stats = cacheUtil.getCacheStats();
            return (int) stats.getOrDefault("totalKeys", 0);
        } catch (Exception e) {
            log.error("获取缓存键数量失败", e);
            return 0;
        }
    }

    private double getHitRate(CacheUtil cacheUtil) {
        try {
            Map<String, Object> stats = cacheUtil.getCacheStats();
            String hitRate = (String) stats.getOrDefault("hitRate", "0.00%");
            return Double.parseDouble(hitRate.replace("%", ""));
        } catch (Exception e) {
            log.error("获取缓存命中率失败", e);
            return 0.0;
        }
    }

    private double getHitCount(CacheUtil cacheUtil) {
        try {
            Map<String, Object> stats = cacheUtil.getCacheStats();
            return ((Number) stats.getOrDefault("hitCount", 0)).doubleValue();
        } catch (Exception e) {
            log.error("获取缓存命中次数失败", e);
            return 0.0;
        }
    }

    private double getMissCount(CacheUtil cacheUtil) {
        try {
            Map<String, Object> stats = cacheUtil.getCacheStats();
            return ((Number) stats.getOrDefault("missCount", 0)).doubleValue();
        } catch (Exception e) {
            log.error("获取缓存未命中次数失败", e);
            return 0.0;
        }
    }

    private double getActiveConnections() {
        try {
            return 0.0;
        } catch (Exception e) {
            log.error("获取 Redis 连接数失败", e);
            return 0.0;
        }
    }
}
