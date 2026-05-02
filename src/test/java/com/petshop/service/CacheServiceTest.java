package com.petshop.service;

import com.petshop.base.AbstractServiceTest;
import com.petshop.service.impl.CacheServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.util.Optional;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("CacheService 单元测试")
class CacheServiceTest extends AbstractServiceTest {

    private CacheService cacheService;

    @BeforeEach
    void setUp() {
        cacheService = new CacheServiceImpl();
    }

    @Nested
    @DisplayName("基本读写操作测试")
    class BasicOperationsTest {

        @Test
        @DisplayName("测试 put 和 get 操作")
        void testPutAndGet() {
            String key = "test:string";
            String value = "Hello Caffeine";

            cacheService.put(key, value);
            Optional<String> result = cacheService.get(key, String.class);

            assertThat(result).isPresent();
            assertThat(result.get()).isEqualTo(value);
        }

        @Test
        @DisplayName("测试获取不存在的缓存")
        void testGetNonExistent() {
            Optional<String> result = cacheService.get("non-existent-key", String.class);
            assertThat(result).isEmpty();
        }

        @Test
        @DisplayName("测试缓存覆盖写入")
        void testOverwriteCache() {
            String key = "test:overwrite";

            cacheService.put(key, "value1");
            cacheService.put(key, "value2");

            Optional<String> result = cacheService.get(key, String.class);
            assertThat(result).isPresent();
            assertThat(result.get()).isEqualTo("value2");
        }

        @Test
        @DisplayName("测试缓存 null 值")
        void testPutNullValue() {
            String key = "test:null";
            cacheService.put(key, null);

            Optional<Object> result = cacheService.get(key, Object.class);
            assertThat(result).isEmpty();
        }
    }

    @Nested
    @DisplayName("自定义过期时间测试")
    class ExpirationTest {

        @Test
        @DisplayName("测试自定义过期时间写入")
        void testPutWithExpiration() {
            String key = "test:expire";
            String value = "expire-test";

            cacheService.put(key, value, 5);

            Optional<String> result = cacheService.get(key, String.class);
            assertThat(result).isPresent();
            assertThat(result.get()).isEqualTo(value);
        }
    }

    @Nested
    @DisplayName("缓存删除操作测试")
    class EvictionTest {

        @Test
        @DisplayName("测试删除单个缓存")
        void testEvict() {
            String key = "test:evict";
            cacheService.put(key, "value");

            cacheService.evict(key);

            Optional<String> result = cacheService.get(key, String.class);
            assertThat(result).isEmpty();
        }

        @Test
        @DisplayName("测试清空所有缓存")
        void testClear() {
            cacheService.put("key1", "value1");
            cacheService.put("key2", "value2");
            cacheService.put("key3", "value3");

            cacheService.clear();

            assertThat(cacheService.size()).isEqualTo(0);
        }
    }

    @Nested
    @DisplayName("缓存存在性检查测试")
    class ContainsKeyTest {

        @Test
        @DisplayName("测试存在的缓存键")
        void testContainsKeyExists() {
            String key = "test:exists";
            cacheService.put(key, "value");

            assertThat(cacheService.containsKey(key)).isTrue();
        }

        @Test
        @DisplayName("测试不存在的缓存键")
        void testContainsKeyNotExists() {
            assertThat(cacheService.containsKey("non-existent")).isFalse();
        }

        @Test
        @DisplayName("测试删除后键不存在")
        void testContainsKeyAfterEvict() {
            String key = "test:evicted";
            cacheService.put(key, "value");
            cacheService.evict(key);

            assertThat(cacheService.containsKey(key)).isFalse();
        }
    }

    @Nested
    @DisplayName("缓存大小测试")
    class SizeTest {

        @Test
        @DisplayName("测试空缓存大小")
        void testEmptyCacheSize() {
            cacheService.clear();
            assertThat(cacheService.size()).isEqualTo(0);
        }

        @Test
        @DisplayName("测试添加缓存后大小")
        void testCacheSizeAfterPut() {
            cacheService.clear();
            cacheService.put("key1", "value1");
            cacheService.put("key2", "value2");

            assertThat(cacheService.size()).isEqualTo(2);
        }
    }

    @Nested
    @DisplayName("getOrDefault 测试")
    class GetOrDefaultTest {

        @Test
        @DisplayName("测试缓存命中时返回缓存值")
        void testGetOrDefaultCacheHit() {
            String key = "test:default:hit";
            cacheService.put(key, "cached-value");

            String result = cacheService.getOrDefault(key, String.class, () -> "default-value");

            assertThat(result).isEqualTo("cached-value");
        }

        @Test
        @DisplayName("测试缓存未命中时执行 supplier")
        void testGetOrDefaultCacheMiss() {
            String key = "test:default:miss";
            AtomicInteger callCount = new AtomicInteger(0);

            String result = cacheService.getOrDefault(key, String.class, () -> {
                callCount.incrementAndGet();
                return "computed-value";
            });

            assertThat(result).isEqualTo("computed-value");
            assertThat(callCount.get()).isEqualTo(1);

            Optional<String> cached = cacheService.get(key, String.class);
            assertThat(cached).isPresent();
            assertThat(cached.get()).isEqualTo("computed-value");
        }

        @Test
        @DisplayName("测试自定义过期时间的 getOrDefault")
        void testGetOrDefaultWithExpiration() {
            String key = "test:default:expire";
            AtomicInteger callCount = new AtomicInteger(0);

            String result = cacheService.getOrDefault(key, String.class, () -> {
                callCount.incrementAndGet();
                return "value";
            }, 10);

            assertThat(result).isEqualTo("value");
            assertThat(callCount.get()).isEqualTo(1);
        }
    }

    @Nested
    @DisplayName("计数器操作测试")
    class CounterTest {

        @Test
        @DisplayName("测试 increment 默认增量")
        void testIncrementDefault() {
            String key = "test:counter:inc";

            long result1 = cacheService.increment(key);
            long result2 = cacheService.increment(key);
            long result3 = cacheService.increment(key);

            assertThat(result1).isEqualTo(1);
            assertThat(result2).isEqualTo(2);
            assertThat(result3).isEqualTo(3);
        }

        @Test
        @DisplayName("测试 increment 自定义增量")
        void testIncrementWithDelta() {
            String key = "test:counter:delta";

            long result = cacheService.increment(key, 5);

            assertThat(result).isEqualTo(5);
        }

        @Test
        @DisplayName("测试 decrement 默认减量")
        void testDecrementDefault() {
            String key = "test:counter:dec";
            cacheService.put(key, 10L);

            long result1 = cacheService.decrement(key);
            long result2 = cacheService.decrement(key);

            assertThat(result1).isEqualTo(9);
            assertThat(result2).isEqualTo(8);
        }

        @Test
        @DisplayName("测试 decrement 自定义减量")
        void testDecrementWithDelta() {
            String key = "test:counter:decdelta";
            cacheService.put(key, 20L);

            long result = cacheService.decrement(key, 5);

            assertThat(result).isEqualTo(15);
        }

        @Test
        @DisplayName("测试从字符串转换的计数器")
        void testCounterFromString() {
            String key = "test:counter:string";
            cacheService.put(key, "100");

            long result = cacheService.increment(key);

            assertThat(result).isEqualTo(101);
        }
    }

    @Nested
    @DisplayName("缓存统计测试")
    class StatsTest {

        @Test
        @DisplayName("测试获取缓存统计信息")
        void testGetStats() {
            cacheService.put("stats-key1", "value1");
            cacheService.put("stats-key2", "value2");

            cacheService.get("stats-key1", String.class);
            cacheService.get("stats-key2", String.class);
            cacheService.get("non-existent", String.class);

            CacheService.CacheStats stats = cacheService.getStats();

            assertThat(stats).isNotNull();
            assertThat(stats.size()).isGreaterThanOrEqualTo(2);
        }
    }

    @Nested
    @DisplayName("并发操作测试")
    class ConcurrencyTest {

        @Test
        @DisplayName("测试并发写入")
        void testConcurrentPut() throws InterruptedException {
            int threadCount = 10;
            ExecutorService executor = Executors.newFixedThreadPool(threadCount);
            CountDownLatch latch = new CountDownLatch(threadCount);
            AtomicInteger successCount = new AtomicInteger(0);

            for (int i = 0; i < threadCount; i++) {
                final int index = i;
                executor.submit(() -> {
                    try {
                        cacheService.put("concurrent-key-" + index, "value-" + index);
                        successCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await();
            executor.shutdown();

            assertThat(successCount.get()).isEqualTo(threadCount);
            assertThat(cacheService.size()).isGreaterThanOrEqualTo(threadCount);
        }

        @Test
        @DisplayName("测试并发计数器增加")
        void testConcurrentIncrement() throws InterruptedException {
            int threadCount = 100;
            String key = "concurrent-counter";
            ExecutorService executor = Executors.newFixedThreadPool(threadCount);
            CountDownLatch latch = new CountDownLatch(threadCount);

            for (int i = 0; i < threadCount; i++) {
                executor.submit(() -> {
                    try {
                        cacheService.increment(key);
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await();
            executor.shutdown();

            Optional<Long> result = cacheService.get(key, Long.class);
            assertThat(result).isPresent();
        }
    }

    @Nested
    @DisplayName("类型转换测试")
    class TypeConversionTest {

        @Test
        @DisplayName("测试存储和获取 Integer 类型")
        void testIntegerType() {
            String key = "test:integer";
            cacheService.put(key, 42);

            Optional<Integer> result = cacheService.get(key, Integer.class);
            assertThat(result).isPresent();
            assertThat(result.get()).isEqualTo(42);
        }

        @Test
        @DisplayName("测试存储和获取 Long 类型")
        void testLongType() {
            String key = "test:long";
            cacheService.put(key, 123456789L);

            Optional<Long> result = cacheService.get(key, Long.class);
            assertThat(result).isPresent();
            assertThat(result.get()).isEqualTo(123456789L);
        }

        @Test
        @DisplayName("测试存储和获取自定义对象类型")
        void testCustomObjectType() {
            String key = "test:object";
            TestData data = new TestData("test-name", 100);
            cacheService.put(key, data);

            Optional<TestData> result = cacheService.get(key, TestData.class);
            assertThat(result).isPresent();
            assertThat(result.get().name()).isEqualTo("test-name");
            assertThat(result.get().value()).isEqualTo(100);
        }
    }

    record TestData(String name, int value) {}
}
