package com.petshop.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.util.CollectionUtils;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;

/**
 * Redis 缓存工具类
 * 提供常用的缓存操作，支持缓存穿透、击穿、雪崩防护
 */
@Slf4j
@Component
public class CacheUtil {

    private final RedisTemplate<String, Object> redisTemplate;

    public CacheUtil(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    /**
     * 获取缓存
     *
     * @param key 缓存键
     * @return 缓存值
     */
    public Object get(String key) {
        return redisTemplate.opsForValue().get(key);
    }

    /**
     * 获取缓存（泛型）
     *
     * @param key 缓存键
     * @param clazz 目标类型
     * @return 缓存值
     */
    @SuppressWarnings("unchecked")
    public <T> T get(String key, Class<T> clazz) {
        Object value = redisTemplate.opsForValue().get(key);
        if (value != null && clazz.isInstance(value)) {
            return (T) value;
        }
        return null;
    }

    /**
     * 设置缓存
     *
     * @param key 缓存键
     * @param value 缓存值
     * @return 是否成功
     */
    public boolean set(String key, Object value) {
        try {
            redisTemplate.opsForValue().set(key, value);
            return true;
        } catch (Exception e) {
            log.error("设置缓存失败：key={}", key, e);
            return false;
        }
    }

    /**
     * 设置缓存（带过期时间）
     *
     * @param key 缓存键
     * @param value 缓存值
     * @param timeout 过期时间
     * @param unit 时间单位
     * @return 是否成功
     */
    public boolean set(String key, Object value, long timeout, TimeUnit unit) {
        try {
            redisTemplate.opsForValue().set(key, value, timeout, unit);
            return true;
        } catch (Exception e) {
            log.error("设置缓存失败：key={}", key, e);
            return false;
        }
    }

    /**
     * 设置缓存（带随机过期时间，防雪崩）
     *
     * @param key 缓存键
     * @param value 缓存值
     * @param baseTimeout 基础过期时间
     * @param randomRange 随机范围（秒）
     * @return 是否成功
     */
    public boolean setWithRandomTTL(String key, Object value, long baseTimeout, long randomRange) {
        try {
            long randomTTL = baseTimeout + (long) (Math.random() * randomRange);
            redisTemplate.opsForValue().set(key, value, randomTTL, TimeUnit.SECONDS);
            log.debug("设置缓存（随机 TTL）：key={}, TTL={}s", key, randomTTL);
            return true;
        } catch (Exception e) {
            log.error("设置缓存失败：key={}", key, e);
            return false;
        }
    }

    /**
     * 删除缓存
     *
     * @param key 缓存键
     * @return 是否成功
     */
    public boolean delete(String key) {
        try {
            redisTemplate.delete(key);
            return true;
        } catch (Exception e) {
            log.error("删除缓存失败：key={}", key, e);
            return false;
        }
    }

    /**
     * 批量删除缓存
     *
     * @param keys 缓存键集合
     * @return 是否成功
     */
    public boolean delete(Collection<String> keys) {
        if (CollectionUtils.isEmpty(keys)) {
            return false;
        }
        try {
            redisTemplate.delete(keys);
            return true;
        } catch (Exception e) {
            log.error("批量删除缓存失败：keys={}", keys, e);
            return false;
        }
    }

    /**
     * 判断缓存是否存在
     *
     * @param key 缓存键
     * @return 是否存在
     */
    public boolean hasKey(String key) {
        try {
            Boolean hasKey = redisTemplate.hasKey(key);
            return hasKey != null && hasKey;
        } catch (Exception e) {
            log.error("检查缓存失败：key={}", key, e);
            return false;
        }
    }

    /**
     * 设置缓存过期时间
     *
     * @param key 缓存键
     * @param timeout 过期时间
     * @param unit 时间单位
     * @return 是否成功
     */
    public boolean expire(String key, long timeout, TimeUnit unit) {
        try {
            redisTemplate.expire(key, timeout, unit);
            return true;
        } catch (Exception e) {
            log.error("设置过期时间失败：key={}", key, e);
            return false;
        }
    }

    /**
     * 获取缓存剩余过期时间
     *
     * @param key 缓存键
     * @return 剩余时间（秒）
     */
    public long getExpire(String key) {
        try {
            Long expire = redisTemplate.getExpire(key, TimeUnit.SECONDS);
            return expire != null ? expire : -1;
        } catch (Exception e) {
            log.error("获取过期时间失败：key={}", key, e);
            return -1;
        }
    }

    /**
     * 缓存穿透防护：设置空值缓存
     *
     * @param key 缓存键
     * @param timeout 过期时间（较短）
     * @param unit 时间单位
     */
    public void setNullCache(String key, long timeout, TimeUnit unit) {
        try {
            redisTemplate.opsForValue().set(key, "", timeout, unit);
            log.debug("设置空值缓存：key={}, TTL={} {}", key, timeout, unit);
        } catch (Exception e) {
            log.error("设置空值缓存失败：key={}", key, e);
        }
    }

    /**
     * 判断是否为空值缓存
     *
     * @param value 缓存值
     * @return 是否为空值缓存
     */
    public boolean isNullCache(Object value) {
        return value instanceof String && "".equals(value);
    }

    /**
     * Hash 类型：设置字段值
     *
     * @param key 缓存键
     * @param hashKey 字段键
     * @param value 字段值
     */
    public void hSet(String key, String hashKey, Object value) {
        redisTemplate.opsForHash().put(key, hashKey, value);
    }

    /**
     * Hash 类型：获取字段值
     *
     * @param key 缓存键
     * @param hashKey 字段键
     * @return 字段值
     */
    public Object hGet(String key, String hashKey) {
        return redisTemplate.opsForHash().get(key, hashKey);
    }

    /**
     * Hash 类型：获取所有字段值
     *
     * @param key 缓存键
     * @return 所有字段值
     */
    public Map<Object, Object> hGetAll(String key) {
        return redisTemplate.opsForHash().entries(key);
    }

    /**
     * Hash 类型：删除字段
     *
     * @param key 缓存键
     * @param hashKeys 字段键集合
     */
    public void hDelete(String key, Object... hashKeys) {
        redisTemplate.opsForHash().delete(key, hashKeys);
    }

    /**
     * 获取所有匹配的键
     *
     * @param pattern 键模式（如：user:*）
     * @return 键集合
     */
    public Set<String> keys(String pattern) {
        return redisTemplate.keys(pattern);
    }

    /**
     * 自增操作
     *
     * @param key 缓存键
     * @return 自增后的值
     */
    public long increment(String key) {
        return redisTemplate.opsForValue().increment(key);
    }

    /**
     * 自减操作
     *
     * @param key 缓存键
     * @return 自减后的值
     */
    public long decrement(String key) {
        return redisTemplate.opsForValue().decrement(key);
    }

    /**
     * 获取缓存统计信息
     *
     * @return 统计信息 Map
     */
    public Map<String, Object> getCacheStats() {
        Map<String, Object> stats = new java.util.HashMap<>();
        try {
            Set<String> allKeys = redisTemplate.keys("*");
            stats.put("totalKeys", allKeys != null ? allKeys.size() : 0);
            
            long hitCount = 0;
            long missCount = 0;
            
            Object hitObj = redisTemplate.opsForValue().get("cache:stats:hit");
            Object missObj = redisTemplate.opsForValue().get("cache:stats:miss");
            
            if (hitObj != null) {
                hitCount = Long.parseLong(hitObj.toString());
            }
            if (missObj != null) {
                missCount = Long.parseLong(missObj.toString());
            }
            
            stats.put("hitCount", hitCount);
            stats.put("missCount", missCount);
            stats.put("hitRate", hitCount + missCount > 0 ? 
                String.format("%.2f%%", hitCount * 100.0 / (hitCount + missCount)) : "0.00%");
                
        } catch (Exception e) {
            log.error("获取缓存统计失败", e);
        }
        return stats;
    }

    /**
     * 记录缓存命中
     */
    public void recordHit() {
        redisTemplate.opsForValue().increment("cache:stats:hit");
    }

    /**
     * 记录缓存未命中
     */
    public void recordMiss() {
        redisTemplate.opsForValue().increment("cache:stats:miss");
    }
}
