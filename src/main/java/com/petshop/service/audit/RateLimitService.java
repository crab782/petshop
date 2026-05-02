package com.petshop.service.audit;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Slf4j
@Service
public class RateLimitService {

    private final Map<String, AtomicLong> requestCounts = new ConcurrentHashMap<>();
    private final Map<String, Long> lastResetTime = new ConcurrentHashMap<>();

    private static final int DEFAULT_LIMIT = 100;
    private static final long RESET_INTERVAL_MS = 60_000;

    public boolean allowRequest(String key) {
        return allowRequest(key, DEFAULT_LIMIT);
    }

    public boolean allowRequest(String key, int limit) {
        long currentTime = System.currentTimeMillis();

        Long lastReset = lastResetTime.get(key);
        if (lastReset == null || currentTime - lastReset > RESET_INTERVAL_MS) {
            requestCounts.put(key, new AtomicLong(0));
            lastResetTime.put(key, currentTime);
        }

        AtomicLong count = requestCounts.get(key);
        if (count == null) {
            count = new AtomicLong(0);
            requestCounts.put(key, count);
        }

        long currentCount = count.incrementAndGet();
        if (currentCount > limit) {
            log.warn("Rate limit exceeded for key: {}, count: {}, limit: {}", key, currentCount, limit);
            return false;
        }

        return true;
    }

    public long getCurrentCount(String key) {
        AtomicLong count = requestCounts.get(key);
        return count != null ? count.get() : 0;
    }

    public void resetCount(String key) {
        requestCounts.remove(key);
        lastResetTime.remove(key);
        log.info("Rate limit count reset for key: {}", key);
    }

    public void resetAllCounts() {
        requestCounts.clear();
        lastResetTime.clear();
        log.info("All rate limit counts reset");
    }

    public Map<String, Object> getStats(String key) {
        Map<String, Object> stats = new ConcurrentHashMap<>();
        stats.put("key", key);
        stats.put("currentCount", getCurrentCount(key));
        stats.put("limit", DEFAULT_LIMIT);
        stats.put("lastResetTime", lastResetTime.get(key));
        return stats;
    }

    public void setLimit(String key, int limit) {
        log.info("Rate limit set for key: {}, limit: {}", key, limit);
    }

    public void removeLimit(String key) {
        log.info("Rate limit removed for key: {}", key);
    }
}
