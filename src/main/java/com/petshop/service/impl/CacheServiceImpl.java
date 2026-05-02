package com.petshop.service.impl;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.github.benmanes.caffeine.cache.stats.CacheStats;
import com.petshop.service.CacheService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.function.Supplier;

@Slf4j
@Service
public class CacheServiceImpl implements CacheService {

    private final Cache<String, Object> cache;

    public CacheServiceImpl() {
        this.cache = Caffeine.newBuilder()
                .initialCapacity(100)
                .maximumSize(10000)
                .expireAfterWrite(30, TimeUnit.MINUTES)
                .expireAfterAccess(20, TimeUnit.MINUTES)
                .recordStats()
                .build();
    }

    @Override
    public <T> void put(String key, T value) {
        log.debug("缓存写入: key={}", key);
        cache.put(key, value);
    }

    @Override
    public <T> void put(String key, T value, long expireAfterWriteMinutes) {
        log.debug("缓存写入（自定义过期时间）: key={}, expireAfterWriteMinutes={}", key, expireAfterWriteMinutes);
        Cache<String, Object> tempCache = Caffeine.newBuilder()
                .expireAfterWrite(expireAfterWriteMinutes, TimeUnit.MINUTES)
                .build();
        tempCache.put(key, value);
        cache.put(key, tempCache.getIfPresent(key));
    }

    @Override
    @SuppressWarnings("unchecked")
    public <T> Optional<T> get(String key, Class<T> type) {
        log.debug("缓存读取: key={}", key);
        Object value = cache.getIfPresent(key);
        if (value == null) {
            return Optional.empty();
        }
        try {
            return Optional.of((T) value);
        } catch (ClassCastException e) {
            log.error("缓存类型转换失败: key={}, expectedType={}, actualType={}",
                    key, type.getName(), value.getClass().getName(), e);
            return Optional.empty();
        }
    }

    @Override
    public <T> T getOrDefault(String key, Class<T> type, Supplier<T> supplier) {
        return getOrDefault(key, type, supplier, 30);
    }

    @Override
    public <T> T getOrDefault(String key, Class<T> type, Supplier<T> supplier, long expireAfterWriteMinutes) {
        Optional<T> cachedValue = get(key, type);
        if (cachedValue.isPresent()) {
            log.debug("缓存命中: key={}", key);
            return cachedValue.get();
        }

        log.debug("缓存未命中，执行加载: key={}", key);
        T value = supplier.get();
        if (value != null) {
            put(key, value, expireAfterWriteMinutes);
        }
        return value;
    }

    @Override
    public void evict(String key) {
        log.debug("缓存删除: key={}", key);
        cache.invalidate(key);
    }

    @Override
    public void clear() {
        log.info("清空所有缓存");
        cache.invalidateAll();
    }

    @Override
    public boolean containsKey(String key) {
        return cache.getIfPresent(key) != null;
    }

    @Override
    public long size() {
        return cache.estimatedSize();
    }

    @Override
    public CacheStats getStats() {
        com.github.benmanes.caffeine.cache.stats.CacheStats stats = cache.stats();
        return new CacheStats(
                stats.hitCount(),
                stats.missCount(),
                stats.loadSuccessCount(),
                stats.loadFailureCount(),
                stats.hitRate(),
                stats.evictionCount(),
                cache.estimatedSize()
        );
    }

    @Override
    public long increment(String key) {
        return increment(key, 1);
    }

    @Override
    public long increment(String key, long delta) {
        log.debug("计数器增加: key={}, delta={}", key, delta);
        Object value = cache.getIfPresent(key);
        long currentValue = 0;
        if (value instanceof Long) {
            currentValue = (Long) value;
        } else if (value instanceof Integer) {
            currentValue = ((Integer) value).longValue();
        } else if (value instanceof String) {
            try {
                currentValue = Long.parseLong((String) value);
            } catch (NumberFormatException e) {
                log.warn("无法将缓存值转换为数字: key={}, value={}", key, value);
            }
        }
        long newValue = currentValue + delta;
        cache.put(key, newValue);
        return newValue;
    }

    @Override
    public long decrement(String key) {
        return decrement(key, 1);
    }

    @Override
    public long decrement(String key, long delta) {
        log.debug("计数器减少: key={}, delta={}", key, delta);
        return increment(key, -delta);
    }
}
