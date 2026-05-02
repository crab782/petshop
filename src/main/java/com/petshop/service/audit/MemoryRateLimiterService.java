package com.petshop.service.audit;

import com.google.common.util.concurrent.RateLimiter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
public class MemoryRateLimiterService {

    private final Map<String, RateLimiter> rateLimiters = new ConcurrentHashMap<>();
    private final Map<String, RateLimitConfig> configs = new ConcurrentHashMap<>();

    public boolean tryAcquire(String key) {
        return tryAcquire(key, 1);
    }

    public boolean tryAcquire(String key, int permits) {
        RateLimiter rateLimiter = rateLimiters.computeIfAbsent(key, k -> {
            RateLimitConfig config = configs.getOrDefault(k, new RateLimitConfig(100.0, 1));
            return RateLimiter.create(config.getQps(), config.getWarmupPeriod(), TimeUnit.SECONDS);
        });

        boolean acquired = rateLimiter.tryAcquire(permits);
        if (!acquired) {
            log.warn("Rate limit exceeded for key: {}, permits: {}", key, permits);
        }
        return acquired;
    }

    public boolean tryAcquire(String key, int permits, long timeout, TimeUnit unit) {
        RateLimiter rateLimiter = rateLimiters.computeIfAbsent(key, k -> {
            RateLimitConfig config = configs.getOrDefault(k, new RateLimitConfig(100.0, 1));
            return RateLimiter.create(config.getQps(), config.getWarmupPeriod(), TimeUnit.SECONDS);
        });

        boolean acquired = rateLimiter.tryAcquire(permits, timeout, unit);
        if (!acquired) {
            log.warn("Rate limit exceeded for key: {}, permits: {}, timeout: {} {}", key, permits, timeout, unit);
        }
        return acquired;
    }

    public void setRateLimit(String key, double permitsPerSecond) {
        log.info("Setting rate limit for key: {}, permitsPerSecond: {}", key, permitsPerSecond);
        configs.put(key, new RateLimitConfig(permitsPerSecond, 1));
        RateLimiter rateLimiter = rateLimiters.get(key);
        if (rateLimiter != null) {
            rateLimiter.setRate(permitsPerSecond);
        } else {
            rateLimiters.put(key, RateLimiter.create(permitsPerSecond));
        }
    }

    public void setRateLimit(String key, double permitsPerSecond, long warmupPeriod, TimeUnit unit) {
        log.info("Setting rate limit for key: {}, permitsPerSecond: {}, warmupPeriod: {} {}",
                key, permitsPerSecond, warmupPeriod, unit);
        int warmupSeconds = (int) unit.toSeconds(warmupPeriod);
        configs.put(key, new RateLimitConfig(permitsPerSecond, warmupSeconds));
        rateLimiters.put(key, RateLimiter.create(permitsPerSecond, warmupSeconds, TimeUnit.SECONDS));
    }

    public void removeRateLimit(String key) {
        log.info("Removing rate limit for key: {}", key);
        rateLimiters.remove(key);
        configs.remove(key);
    }

    public double getRate(String key) {
        RateLimiter rateLimiter = rateLimiters.get(key);
        return rateLimiter != null ? rateLimiter.getRate() : 0.0;
    }

    public Map<String, Object> getStats(String key) {
        Map<String, Object> stats = new ConcurrentHashMap<>();
        stats.put("key", key);
        stats.put("rate", getRate(key));
        RateLimitConfig config = configs.get(key);
        if (config != null) {
            stats.put("qps", config.getQps());
            stats.put("warmupPeriod", config.getWarmupPeriod());
        }
        return stats;
    }

    public void clearAll() {
        log.info("Clearing all rate limiters");
        rateLimiters.clear();
        configs.clear();
    }

    private static class RateLimitConfig {
        private final double qps;
        private final int warmupPeriod;

        public RateLimitConfig(double qps, int warmupPeriod) {
            this.qps = qps;
            this.warmupPeriod = warmupPeriod;
        }

        public double getQps() {
            return qps;
        }

        public int getWarmupPeriod() {
            return warmupPeriod;
        }
    }
}
