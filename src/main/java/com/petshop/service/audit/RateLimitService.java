package com.petshop.service.audit;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

/**
 * 限流服务（基于 Redis + Lua 的滑动窗口算法）
 */
@Service
public class RateLimitService {

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    private static final String RATE_LIMIT_KEY_PREFIX = "audit:rate_limit:";
    private static final String BLOCK_KEY_PREFIX = "audit:block:";

    /**
     * 检查是否超过限流阈值
     *
     * @param key     限流 key
     * @param limit   限制次数
     * @param window  时间窗口（秒）
     * @return true-未超限，false-已超限
     */
    public boolean checkRateLimit(String key, int limit, int window) {
        String redisKey = RATE_LIMIT_KEY_PREFIX + key;
        long currentTime = System.currentTimeMillis();
        long windowStart = currentTime - window * 1000L;

        // 使用 ZSet 实现滑动窗口
        Boolean added = redisTemplate.opsForZSet().add(redisKey, String.valueOf(currentTime), currentTime);
        if (Boolean.FALSE.equals(added)) {
            return false;
        }

        // 移除窗口外的数据
        redisTemplate.opsForZSet().removeRangeByScore(redisKey, 0, windowStart);

        // 统计当前窗口内的请求数
        Long count = redisTemplate.opsForZSet().size(redisKey);

        // 设置过期时间
        redisTemplate.expire(redisKey, window + 1, TimeUnit.SECONDS);

        return count != null && count <= limit;
    }

    /**
     * 获取当前窗口内的请求数
     */
    public Long getCurrentCount(String key, int window) {
        String redisKey = RATE_LIMIT_KEY_PREFIX + key;
        long currentTime = System.currentTimeMillis();
        long windowStart = currentTime - window * 1000L;

        // 移除窗口外的数据
        redisTemplate.opsForZSet().removeRangeByScore(redisKey, 0, windowStart);

        return redisTemplate.opsForZSet().size(redisKey);
    }

    /**
     * 将 IP 加入黑名单（临时封禁）
     */
    public void blockIp(String ip, int duration) {
        String blockKey = BLOCK_KEY_PREFIX + ip;
        redisTemplate.opsForValue().set(blockKey, "blocked", duration, TimeUnit.SECONDS);
    }

    /**
     * 检查 IP 是否被封禁
     */
    public boolean isIpBlocked(String ip) {
        String blockKey = BLOCK_KEY_PREFIX + ip;
        return Boolean.TRUE.equals(redisTemplate.hasKey(blockKey));
    }

    /**
     * 解除 IP 封禁
     */
    public void unblockIp(String ip) {
        String blockKey = BLOCK_KEY_PREFIX + ip;
        redisTemplate.delete(blockKey);
    }
}
