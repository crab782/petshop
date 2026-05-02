package com.petshop.service.audit;

import com.petshop.base.AbstractServiceTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("MemoryRateLimiterService 单元测试")
class MemoryRateLimiterServiceTest extends AbstractServiceTest {

    private MemoryRateLimiterService rateLimiterService;

    @BeforeEach
    void setUp() {
        rateLimiterService = new MemoryRateLimiterService();
        rateLimiterService.clearAll();
    }

    @Nested
    @DisplayName("基本限流测试")
    class BasicRateLimitTest {

        @Test
        @DisplayName("测试默认限流配置")
        void testDefaultRateLimit() {
            String key = "test:default";

            boolean result = rateLimiterService.tryAcquire(key);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("测试设置限流速率")
        void testSetRateLimit() {
            String key = "test:set:rate";

            rateLimiterService.setRateLimit(key, 10.0);

            assertThat(rateLimiterService.getRate(key)).isEqualTo(10.0);
        }

        @Test
        @DisplayName("测试获取不存在的限流器速率")
        void testGetNonExistentRate() {
            double rate = rateLimiterService.getRate("non-existent-key");

            assertThat(rate).isEqualTo(0.0);
        }
    }

    @Nested
    @DisplayName("限流获取测试")
    class TryAcquireTest {

        @Test
        @DisplayName("测试单次获取许可")
        void testTryAcquireSingle() {
            String key = "test:acquire:single";
            rateLimiterService.setRateLimit(key, 100.0);

            boolean result = rateLimiterService.tryAcquire(key);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("测试获取多个许可")
        void testTryAcquireMultiple() {
            String key = "test:acquire:multiple";
            rateLimiterService.setRateLimit(key, 100.0);

            boolean result = rateLimiterService.tryAcquire(key, 5);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("测试带超时的获取许可")
        void testTryAcquireWithTimeout() throws InterruptedException {
            String key = "test:acquire:timeout";
            rateLimiterService.setRateLimit(key, 100.0);

            boolean result = rateLimiterService.tryAcquire(key, 1, 100, TimeUnit.MILLISECONDS);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("测试低速率限流")
        void testLowRateLimit() throws InterruptedException {
            String key = "test:low:rate";
            rateLimiterService.setRateLimit(key, 1.0);

            boolean result1 = rateLimiterService.tryAcquire(key);
            boolean result2 = rateLimiterService.tryAcquire(key, 1, 10, TimeUnit.MILLISECONDS);

            assertThat(result1).isTrue();
            assertThat(result2).isFalse();
        }
    }

    @Nested
    @DisplayName("限流配置测试")
    class RateLimitConfigTest {

        @Test
        @DisplayName("测试设置带预热期的限流")
        void testSetRateLimitWithWarmup() {
            String key = "test:warmup";

            rateLimiterService.setRateLimit(key, 50.0, 5, TimeUnit.SECONDS);

            assertThat(rateLimiterService.getRate(key)).isEqualTo(50.0);
        }

        @Test
        @DisplayName("测试移除限流配置")
        void testRemoveRateLimit() {
            String key = "test:remove";
            rateLimiterService.setRateLimit(key, 100.0);

            rateLimiterService.removeRateLimit(key);

            assertThat(rateLimiterService.getRate(key)).isEqualTo(0.0);
        }

        @Test
        @DisplayName("测试清空所有限流配置")
        void testClearAll() {
            rateLimiterService.setRateLimit("key1", 100.0);
            rateLimiterService.setRateLimit("key2", 200.0);

            rateLimiterService.clearAll();

            assertThat(rateLimiterService.getRate("key1")).isEqualTo(0.0);
            assertThat(rateLimiterService.getRate("key2")).isEqualTo(0.0);
        }

        @Test
        @DisplayName("测试更新现有限流速率")
        void testUpdateExistingRateLimit() {
            String key = "test:update";
            rateLimiterService.setRateLimit(key, 50.0);

            rateLimiterService.setRateLimit(key, 100.0);

            assertThat(rateLimiterService.getRate(key)).isEqualTo(100.0);
        }
    }

    @Nested
    @DisplayName("统计信息测试")
    class StatsTest {

        @Test
        @DisplayName("测试获取统计信息")
        void testGetStats() {
            String key = "test:stats";
            rateLimiterService.setRateLimit(key, 100.0);

            Map<String, Object> stats = rateLimiterService.getStats(key);

            assertThat(stats).containsKey("key");
            assertThat(stats).containsKey("rate");
            assertThat(stats.get("key")).isEqualTo(key);
            assertThat(stats.get("rate")).isEqualTo(100.0);
        }

        @Test
        @DisplayName("测试获取带预热期的统计信息")
        void testGetStatsWithWarmup() {
            String key = "test:stats:warmup";
            rateLimiterService.setRateLimit(key, 50.0, 10, TimeUnit.SECONDS);

            Map<String, Object> stats = rateLimiterService.getStats(key);

            assertThat(stats).containsKey("qps");
            assertThat(stats).containsKey("warmupPeriod");
            assertThat(stats.get("qps")).isEqualTo(50.0);
            assertThat(stats.get("warmupPeriod")).isEqualTo(10);
        }

        @Test
        @DisplayName("测试获取不存在限流器的统计信息")
        void testGetStatsNonExistent() {
            Map<String, Object> stats = rateLimiterService.getStats("non-existent");

            assertThat(stats.get("key")).isEqualTo("non-existent");
            assertThat(stats.get("rate")).isEqualTo(0.0);
        }
    }

    @Nested
    @DisplayName("并发限流测试")
    class ConcurrencyTest {

        @Test
        @DisplayName("测试并发获取许可")
        void testConcurrentAcquire() throws InterruptedException {
            String key = "test:concurrent";
            rateLimiterService.setRateLimit(key, 100.0);

            int threadCount = 50;
            ExecutorService executor = Executors.newFixedThreadPool(threadCount);
            CountDownLatch latch = new CountDownLatch(threadCount);
            AtomicInteger successCount = new AtomicInteger(0);

            for (int i = 0; i < threadCount; i++) {
                executor.submit(() -> {
                    try {
                        if (rateLimiterService.tryAcquire(key)) {
                            successCount.incrementAndGet();
                        }
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await();
            executor.shutdown();

            assertThat(successCount.get()).isGreaterThan(0);
            assertThat(successCount.get()).isLessThanOrEqualTo(threadCount);
        }

        @Test
        @DisplayName("测试高并发低速率限流")
        void testHighConcurrencyLowRate() throws InterruptedException {
            String key = "test:high:concurrent";
            rateLimiterService.setRateLimit(key, 5.0);

            int threadCount = 100;
            ExecutorService executor = Executors.newFixedThreadPool(threadCount);
            CountDownLatch latch = new CountDownLatch(threadCount);
            AtomicInteger successCount = new AtomicInteger(0);
            AtomicInteger failCount = new AtomicInteger(0);

            for (int i = 0; i < threadCount; i++) {
                executor.submit(() -> {
                    try {
                        if (rateLimiterService.tryAcquire(key)) {
                            successCount.incrementAndGet();
                        } else {
                            failCount.incrementAndGet();
                        }
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await();
            executor.shutdown();

            assertThat(successCount.get()).isGreaterThan(0);
            assertThat(failCount.get()).isGreaterThan(0);
        }
    }

    @Nested
    @DisplayName("不同键隔离测试")
    class KeyIsolationTest {

        @Test
        @DisplayName("测试不同键的限流隔离")
        void testDifferentKeyIsolation() {
            String key1 = "test:isolation:1";
            String key2 = "test:isolation:2";

            rateLimiterService.setRateLimit(key1, 1.0);
            rateLimiterService.setRateLimit(key2, 100.0);

            boolean result1 = rateLimiterService.tryAcquire(key1);
            boolean result2 = rateLimiterService.tryAcquire(key1, 1, 10, TimeUnit.MILLISECONDS);
            boolean result3 = rateLimiterService.tryAcquire(key2);
            boolean result4 = rateLimiterService.tryAcquire(key2);

            assertThat(result1).isTrue();
            assertThat(result2).isFalse();
            assertThat(result3).isTrue();
            assertThat(result4).isTrue();
        }

        @Test
        @DisplayName("测试移除一个键不影响其他键")
        void testRemoveOneKeyDoesNotAffectOthers() {
            String key1 = "test:remove:1";
            String key2 = "test:remove:2";

            rateLimiterService.setRateLimit(key1, 100.0);
            rateLimiterService.setRateLimit(key2, 100.0);

            rateLimiterService.removeRateLimit(key1);

            assertThat(rateLimiterService.getRate(key1)).isEqualTo(0.0);
            assertThat(rateLimiterService.getRate(key2)).isEqualTo(100.0);
        }
    }

    @Nested
    @DisplayName("边界条件测试")
    class BoundaryTest {

        @Test
        @DisplayName("测试零许可获取")
        void testZeroPermits() {
            String key = "test:zero:permits";
            rateLimiterService.setRateLimit(key, 100.0);

            boolean result = rateLimiterService.tryAcquire(key, 0);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("测试非常高的限流速率")
        void testVeryHighRate() {
            String key = "test:high:rate";

            rateLimiterService.setRateLimit(key, 10000.0);

            assertThat(rateLimiterService.getRate(key)).isEqualTo(10000.0);
        }

        @Test
        @DisplayName("测试非常低的限流速率")
        void testVeryLowRate() {
            String key = "test:low:rate";

            rateLimiterService.setRateLimit(key, 0.1);

            assertThat(rateLimiterService.getRate(key)).isEqualTo(0.1);
        }
    }
}
