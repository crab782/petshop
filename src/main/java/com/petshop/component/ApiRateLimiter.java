package com.petshop.component;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.concurrent.TimeUnit;

@Component
public class ApiRateLimiter {

    private static final Logger logger = LoggerFactory.getLogger(ApiRateLimiter.class);

    private static final String RATE_LIMITER_KEY_PREFIX = "api:rate_limiter:";
    private static final String CALL_COUNT_KEY_PREFIX = "api:call_count:";

    private static final String TOKEN_BUCKET_SCRIPT =
            "local key = KEYS[1]\n" +
            "local capacity = tonumber(ARGV[1])\n" +
            "local rate = tonumber(ARGV[2])\n" +
            "local requested = tonumber(ARGV[3])\n" +
            "local now = tonumber(ARGV[4])\n" +
            "\n" +
            "local info = redis.call('HMGET', key, 'tokens', 'last_refill')\n" +
            "local tokens = tonumber(info[1]) or capacity\n" +
            "local lastRefill = tonumber(info[2]) or now\n" +
            "\n" +
            "local elapsed = now - lastRefill\n" +
            "local refill = elapsed * rate / 1000\n" +
            "tokens = math.min(capacity, tokens + refill)\n" +
            "\n" +
            "local allowed = 0\n" +
            "if tokens >= requested then\n" +
            "    tokens = tokens - requested\n" +
            "    allowed = 1\n" +
            "end\n" +
            "\n" +
            "redis.call('HMSET', key, 'tokens', tokens, 'last_refill', now)\n" +
            "redis.call('PEXPIRE', key, math.ceil(capacity / rate * 1000) + 1000)\n" +
            "\n" +
            "return {allowed, tokens}";

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    public boolean isAllowed(String accessKey, int rateLimit) {
        return isAllowed(accessKey, rateLimit, rateLimit, 1);
    }

    public boolean isAllowed(String accessKey, int capacity, int rate, int requested) {
        String key = RATE_LIMITER_KEY_PREFIX + accessKey;
        long now = System.currentTimeMillis();

        try {
            DefaultRedisScript<Long> script = new DefaultRedisScript<>(TOKEN_BUCKET_SCRIPT, Long.class);
            Long result = redisTemplate.execute(
                    script,
                    Collections.singletonList(key),
                    String.valueOf(capacity),
                    String.valueOf(rate),
                    String.valueOf(requested),
                    String.valueOf(now)
            );

            if (result != null && result == 1L) {
                logger.debug("API限流检查通过: accessKey={}, remaining={}", accessKey, getRemainingTokens(accessKey, capacity, rate));
                return true;
            } else {
                logger.warn("API限流触发: accessKey={}", accessKey);
                return false;
            }
        } catch (Exception e) {
            logger.error("API限流检查异常: accessKey={}, error={}", accessKey, e.getMessage(), e);
            return true;
        }
    }

    public double getRemainingTokens(String accessKey, int capacity, int rate) {
        String key = RATE_LIMITER_KEY_PREFIX + accessKey;
        try {
            Object tokens = redisTemplate.opsForHash().get(key, "tokens");
            if (tokens != null) {
                return Double.parseDouble(tokens.toString());
            }
            return capacity;
        } catch (Exception e) {
            logger.error("获取剩余令牌数异常: accessKey={}", accessKey, e);
            return capacity;
        }
    }

    public void recordCall(String accessKey) {
        String key = CALL_COUNT_KEY_PREFIX + accessKey;
        try {
            redisTemplate.opsForValue().increment(key);
            redisTemplate.expire(key, 24, TimeUnit.HOURS);
        } catch (Exception e) {
            logger.error("记录API调用次数异常: accessKey={}", accessKey, e);
        }
    }

    public Long getCallCount(String accessKey) {
        String key = CALL_COUNT_KEY_PREFIX + accessKey;
        try {
            Object count = redisTemplate.opsForValue().get(key);
            if (count != null) {
                return Long.parseLong(count.toString());
            }
            return 0L;
        } catch (Exception e) {
            logger.error("获取API调用次数异常: accessKey={}", accessKey, e);
            return 0L;
        }
    }

    public void resetRateLimit(String accessKey) {
        String key = RATE_LIMITER_KEY_PREFIX + accessKey;
        try {
            redisTemplate.delete(key);
            logger.info("重置API限流: accessKey={}", accessKey);
        } catch (Exception e) {
            logger.error("重置API限流异常: accessKey={}", accessKey, e);
        }
    }

    public void resetCallCount(String accessKey) {
        String key = CALL_COUNT_KEY_PREFIX + accessKey;
        try {
            redisTemplate.delete(key);
            logger.info("重置API调用次数: accessKey={}", accessKey);
        } catch (Exception e) {
            logger.error("重置API调用次数异常: accessKey={}", accessKey, e);
        }
    }
}
