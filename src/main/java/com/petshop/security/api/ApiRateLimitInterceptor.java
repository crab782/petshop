package com.petshop.security.api;

import com.petshop.entity.api.ApiKey;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.concurrent.TimeUnit;

/**
 * API 限流拦截器
 * 基于令牌桶算法实现限流
 */
@Slf4j
@Component
public class ApiRateLimitInterceptor implements HandlerInterceptor {

    private final RedisTemplate<String, Object> redisTemplate;

    private static final String RATE_LIMIT_KEY_PREFIX = "api:rate_limit:";
    private static final String DAILY_LIMIT_KEY_PREFIX = "api:daily_limit:";
    private static final int DEFAULT_RATE_LIMIT = 100;
    private static final int DEFAULT_DAILY_LIMIT = 10000;
    private static final int RATE_LIMIT_WINDOW_SECONDS = 60;

    public ApiRateLimitInterceptor(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        ApiKey apiKey = (ApiKey) request.getAttribute("API_KEY");
        
        if (apiKey == null) {
            return true;
        }

        String accessKey = apiKey.getAccessKey();
        String requestURI = request.getRequestURI();
        
        int rateLimit = apiKey.getRateLimit() != null ? apiKey.getRateLimit() : DEFAULT_RATE_LIMIT;
        int dailyLimit = apiKey.getDailyLimit() != null ? apiKey.getDailyLimit() : DEFAULT_DAILY_LIMIT;

        if (!checkRateLimit(accessKey, requestURI, rateLimit)) {
            log.warn("API 请求频率超限，Access Key: {}, URI: {}", accessKey, requestURI);
            return false;
        }

        if (!checkDailyLimit(accessKey, dailyLimit)) {
            log.warn("API 每日调用次数超限，Access Key: {}", accessKey);
            return false;
        }

        return true;
    }

    private boolean checkRateLimit(String accessKey, String uri, int limit) {
        String key = RATE_LIMIT_KEY_PREFIX + accessKey + ":" + uri;
        
        Long count = redisTemplate.opsForValue().increment(key);
        
        if (count != null && count == 1) {
            redisTemplate.expire(key, RATE_LIMIT_WINDOW_SECONDS, TimeUnit.SECONDS);
        }

        return count == null || count <= limit;
    }

    private boolean checkDailyLimit(String accessKey, int limit) {
        String key = DAILY_LIMIT_KEY_PREFIX + accessKey + ":" + getTodayDate();
        
        Long count = redisTemplate.opsForValue().increment(key);
        
        if (count != null && count == 1) {
            redisTemplate.expire(key, 24, TimeUnit.HOURS);
        }

        return count == null || count <= limit;
    }

    private String getTodayDate() {
        return java.time.LocalDate.now().toString();
    }
}
