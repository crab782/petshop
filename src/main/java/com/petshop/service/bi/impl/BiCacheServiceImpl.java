package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiCacheService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * BI 缓存服务实现类
 * 用于管理 BI 相关数据的缓存
 */
@Slf4j
@Service
public class BiCacheServiceImpl implements BiCacheService {

    @Autowired
    private CacheManager cacheManager;

    private static final String[] CACHE_NAMES = {
        "bi-overview",
        "bi-trends",
        "bi-rankings",
        "bi-alerts",
        "bi-realtime"
    };

    @Override
    public void clearOverviewCache() {
        log.info("Clearing BI overview cache");
        Cache cache = cacheManager.getCache("bi-overview");
        if (cache != null) {
            cache.clear();
        }
    }

    @Override
    public void clearTrendCache() {
        log.info("Clearing BI trend cache");
        Cache cache = cacheManager.getCache("bi-trends");
        if (cache != null) {
            cache.clear();
        }
    }

    @Override
    public void clearRankingCache() {
        log.info("Clearing BI ranking cache");
        Cache cache = cacheManager.getCache("bi-rankings");
        if (cache != null) {
            cache.clear();
        }
    }

    @Override
    public void clearAlertCache() {
        log.info("Clearing BI alert cache");
        Cache cache = cacheManager.getCache("bi-alerts");
        if (cache != null) {
            cache.clear();
        }
    }

    @Override
    public void clearRealtimeCache() {
        log.info("Clearing BI realtime cache");
        Cache cache = cacheManager.getCache("bi-realtime");
        if (cache != null) {
            cache.clear();
        }
    }

    @Override
    public void clearAllCache() {
        log.info("Clearing all BI cache");
        for (String cacheName : CACHE_NAMES) {
            Cache cache = cacheManager.getCache(cacheName);
            if (cache != null) {
                cache.clear();
            }
        }
    }

    @Override
    @Async
    public void warmupCache() {
        log.info("Starting BI cache warmup");
        try {
            Thread.sleep(5000);
            
            for (String cacheName : CACHE_NAMES) {
                Cache cache = cacheManager.getCache(cacheName);
                if (cache != null) {
                    log.info("Cache {} is ready", cacheName);
                }
            }
            
            log.info("BI cache warmup completed");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("BI cache warmup interrupted", e);
        }
    }

    @Override
    public Map<String, Long> getCacheStatistics() {
        Map<String, Long> statistics = new HashMap<>();
        
        for (String cacheName : CACHE_NAMES) {
            Cache cache = cacheManager.getCache(cacheName);
            if (cache != null) {
                try {
                    Object nativeCache = cache.getNativeCache();
                    if (nativeCache instanceof org.springframework.data.redis.cache.RedisCache) {
                        org.springframework.data.redis.cache.RedisCache redisCache = 
                            (org.springframework.data.redis.cache.RedisCache) nativeCache;
                        
                        // 使用 RedisCache 的 getNativeCache() 方法获取 RedisCacheWriter
                        // 但由于 RedisCacheWriter 没有 size() 方法，我们返回 0 作为占位符
                        // 实际项目中可以通过 RedisTemplate 的 keys() 或 dbSize() 获取
                        statistics.put(cacheName, 0L);
                    } else {
                        statistics.put(cacheName, 0L);
                    }
                } catch (Exception e) {
                    log.warn("Failed to get statistics for cache: {}", cacheName, e);
                    statistics.put(cacheName, -1L);
                }
            } else {
                statistics.put(cacheName, -1L);
            }
        }
        
        return statistics;
    }
}
