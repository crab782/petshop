package com.petshop.service;

import com.petshop.util.CacheUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Redis 缓存功能测试
 */
@SpringBootTest
class CacheServiceTest {

    @Autowired
    private CacheUtil cacheUtil;

    @BeforeEach
    void setUp() {
        // 清理测试数据
        cacheUtil.delete("test:*");
    }

    @Test
    void testSetAndGet() {
        String key = "test:string";
        String value = "Hello Redis";

        assertTrue(cacheUtil.set(key, value));
        Object result = cacheUtil.get(key);
        assertEquals(value, result);
    }

    @Test
    void testSetWithTTL() throws InterruptedException {
        String key = "test:ttl";
        String value = "Expire Soon";

        assertTrue(cacheUtil.set(key, value, 2, TimeUnit.SECONDS));
        assertEquals(value, cacheUtil.get(key));

        Thread.sleep(3000);
        assertNull(cacheUtil.get(key));
    }

    @Test
    void testNullCache() {
        String key = "test:null";
        cacheUtil.setNullCache(key, 5, TimeUnit.MINUTES);

        Object result = cacheUtil.get(key);
        assertTrue(cacheUtil.isNullCache(result));
    }

    @Test
    void testHashOperations() {
        String key = "test:hash";

        cacheUtil.hSet(key, "field1", "value1");
        cacheUtil.hSet(key, "field2", "value2");

        assertEquals("value1", cacheUtil.hGet(key, "field1"));
        assertEquals("value2", cacheUtil.hGet(key, "field2"));
    }

    @Test
    void testHasKey() {
        String key = "test:exists";
        cacheUtil.set(key, "test");

        assertTrue(cacheUtil.hasKey(key));
        cacheUtil.delete(key);
        assertFalse(cacheUtil.hasKey(key));
    }

    @Test
    void testIncrement() {
        String key = "test:counter";
        cacheUtil.set(key, 0);

        long result = cacheUtil.increment(key);
        assertEquals(1, result);

        result = cacheUtil.increment(key);
        assertEquals(2, result);
    }

    @Test
    void testCacheStats() {
        cacheUtil.recordHit();
        cacheUtil.recordHit();
        cacheUtil.recordMiss();

        var stats = cacheUtil.getCacheStats();
        assertEquals(2L, ((Number) stats.get("hitCount")).longValue());
        assertEquals(1L, ((Number) stats.get("missCount")).longValue());
    }
}
