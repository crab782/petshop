package com.petshop.integration.data.cache;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Slf4j
@Component
public class DataCacheManager {
    
    private final Map<String, CacheEntry> cache = new ConcurrentHashMap<>();
    
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
    
    private long defaultTtl = 3600L;
    
    private int maxSize = 1000;
    
    public DataCacheManager() {
        scheduler.scheduleAtFixedRate(this::cleanup, 5, 5, TimeUnit.MINUTES);
    }
    
    public void put(String key, Object value) {
        put(key, value, defaultTtl);
    }
    
    public void put(String key, Object value, long ttl) {
        if (cache.size() >= maxSize) {
            evictOldest();
        }
        
        CacheEntry entry = new CacheEntry(value, LocalDateTime.now().plusSeconds(ttl));
        cache.put(key, entry);
        
        log.debug("Cached data with key: {}, ttl: {}s", key, ttl);
    }
    
    @SuppressWarnings("unchecked")
    public <T> T get(String key) {
        CacheEntry entry = cache.get(key);
        
        if (entry == null) {
            log.debug("Cache miss for key: {}", key);
            return null;
        }
        
        if (entry.isExpired()) {
            cache.remove(key);
            log.debug("Cache expired for key: {}", key);
            return null;
        }
        
        log.debug("Cache hit for key: {}", key);
        return (T) entry.getValue();
    }
    
    public void remove(String key) {
        cache.remove(key);
        log.debug("Removed cache for key: {}", key);
    }
    
    public void clear() {
        cache.clear();
        log.info("Cleared all cache");
    }
    
    public boolean contains(String key) {
        CacheEntry entry = cache.get(key);
        return entry != null && !entry.isExpired();
    }
    
    public int size() {
        return cache.size();
    }
    
    public void setDefaultTtl(long ttl) {
        this.defaultTtl = ttl;
    }
    
    public void setMaxSize(int maxSize) {
        this.maxSize = maxSize;
    }
    
    private void cleanup() {
        log.debug("Starting cache cleanup");
        
        int removed = 0;
        for (Map.Entry<String, CacheEntry> entry : cache.entrySet()) {
            if (entry.getValue().isExpired()) {
                cache.remove(entry.getKey());
                removed++;
            }
        }
        
        log.debug("Cache cleanup completed, removed {} expired entries", removed);
    }
    
    private void evictOldest() {
        String oldestKey = null;
        LocalDateTime oldestTime = LocalDateTime.now();
        
        for (Map.Entry<String, CacheEntry> entry : cache.entrySet()) {
            if (entry.getValue().getCreatedAt().isBefore(oldestTime)) {
                oldestTime = entry.getValue().getCreatedAt();
                oldestKey = entry.getKey();
            }
        }
        
        if (oldestKey != null) {
            cache.remove(oldestKey);
            log.debug("Evicted oldest cache entry: {}", oldestKey);
        }
    }
    
    private static class CacheEntry {
        private final Object value;
        private final LocalDateTime expiresAt;
        private final LocalDateTime createdAt;
        
        public CacheEntry(Object value, LocalDateTime expiresAt) {
            this.value = value;
            this.expiresAt = expiresAt;
            this.createdAt = LocalDateTime.now();
        }
        
        public Object getValue() {
            return value;
        }
        
        public LocalDateTime getCreatedAt() {
            return createdAt;
        }
        
        public boolean isExpired() {
            return LocalDateTime.now().isAfter(expiresAt);
        }
    }
}
