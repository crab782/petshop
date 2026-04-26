package com.petshop.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;
import java.util.function.Supplier;

/**
 * Redis 分布式锁工具类
 * 用于缓存击穿防护
 */
@Slf4j
@Component
public class CacheLock {

    private final RedisTemplate<String, Object> redisTemplate;

    public CacheLock(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    /**
     * 尝试获取分布式锁
     *
     * @param lockKey 锁键
     * @param expireTime 锁过期时间
     * @param unit 时间单位
     * @return 是否获取成功
     */
    public boolean tryLock(String lockKey, long expireTime, TimeUnit unit) {
        try {
            Boolean success = redisTemplate.opsForValue()
                    .setIfAbsent(lockKey, "locked", expireTime, unit);
            return success != null && success;
        } catch (Exception e) {
            log.error("获取分布式锁失败：lockKey={}", lockKey, e);
            return false;
        }
    }

    /**
     * 释放分布式锁
     *
     * @param lockKey 锁键
     */
    public void unlock(String lockKey) {
        try {
            redisTemplate.delete(lockKey);
            log.debug("释放分布式锁：lockKey={}", lockKey);
        } catch (Exception e) {
            log.error("释放分布式锁失败：lockKey={}", lockKey, e);
        }
    }

    /**
     * 带锁执行（缓存击穿防护）
     * 如果缓存不存在，获取锁后从数据库加载数据并缓存
     *
     * @param cacheKey 缓存键
     * @param lockKey 锁键
     * @param lockExpireTime 锁过期时间
     * @param dataLoader 数据加载器
     * @param cacheExpireTime 缓存过期时间
     * @param unit 时间单位
     * @return 缓存数据
     */
    @SuppressWarnings("unchecked")
    public <T> T executeWithLock(String cacheKey, String lockKey, 
                                  long lockExpireTime, Supplier<T> dataLoader,
                                  long cacheExpireTime, TimeUnit unit) {
        // 先尝试获取缓存
        T value = (T) redisTemplate.opsForValue().get(cacheKey);
        if (value != null && !"".equals(value)) {
            log.debug("缓存命中：key={}", cacheKey);
            return value;
        }

        // 缓存不存在，尝试获取锁
        boolean locked = tryLock(lockKey, lockExpireTime, unit);
        if (!locked) {
            // 未获取到锁，等待重试
            try {
                Thread.sleep(100);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            // 重试一次
            value = (T) redisTemplate.opsForValue().get(cacheKey);
            if (value != null && !"".equals(value)) {
                return value;
            }
            locked = tryLock(lockKey, lockExpireTime, unit);
        }

        if (locked) {
            try {
                // 双重检查
                value = (T) redisTemplate.opsForValue().get(cacheKey);
                if (value != null && !"".equals(value)) {
                    return value;
                }

                // 从数据库加载数据
                log.debug("从数据库加载数据：key={}", cacheKey);
                value = dataLoader.get();

                if (value != null) {
                    // 缓存数据
                    redisTemplate.opsForValue().set(cacheKey, value, cacheExpireTime, unit);
                } else {
                    // 空值缓存，防止缓存穿透
                    redisTemplate.opsForValue().set(cacheKey, "", 5, TimeUnit.MINUTES);
                }

                return value;
            } finally {
                unlock(lockKey);
            }
        } else {
            // 仍然未获取到锁，返回 null
            log.warn("未能获取分布式锁：lockKey={}", lockKey);
            return null;
        }
    }

    /**
     * 带锁执行（简化版）
     *
     * @param cacheKey 缓存键
     * @param dataLoader 数据加载器
     * @param cacheExpireTime 缓存过期时间
     * @param unit 时间单位
     * @return 缓存数据
     */
    @SuppressWarnings("unchecked")
    public <T> T executeWithLock(String cacheKey, Supplier<T> dataLoader,
                                  long cacheExpireTime, TimeUnit unit) {
        String lockKey = "lock:" + cacheKey;
        return executeWithLock(cacheKey, lockKey, 10, dataLoader, cacheExpireTime, unit);
    }
}
