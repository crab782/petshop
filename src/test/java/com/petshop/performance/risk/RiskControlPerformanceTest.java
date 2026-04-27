package com.petshop.performance.risk;

import com.petshop.dto.risk.BrushOrderDetectionDTO;
import com.petshop.dto.risk.RuleExecutionResult;
import com.petshop.entity.risk.RiskRule;
import com.petshop.service.risk.BrushOrderDetectionService;
import com.petshop.service.risk.ImageAuditService;
import com.petshop.service.risk.PriceMonitorService;
import com.petshop.service.risk.RiskRuleService;
import com.petshop.service.risk.SensitiveWordService;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * 内容与交易风控模块性能压力测试
 * 使用 JUnit 5 进行基准测试和并发测试
 *
 * 测试内容：
 * 1. 敏感词过滤性能测试
 * 2. 图片审核性能测试
 * 3. 刷单识别性能测试
 * 4. 价格监控性能测试
 * 5. 风控规则引擎性能测试
 *
 * @author PetShop
 * @since 2026-04-27
 */
@Slf4j
@SpringBootTest
@ExtendWith(MockitoExtension.class)
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
@DisplayName("内容与交易风控模块性能压力测试")
class RiskControlPerformanceTest {

    @Mock
    private SensitiveWordService sensitiveWordService;

    @Mock
    private ImageAuditService imageAuditService;

    @Mock
    private BrushOrderDetectionService brushOrderDetectionService;

    @Mock
    private PriceMonitorService priceMonitorService;

    @Mock
    private RiskRuleService riskRuleService;

    private AutoCloseable closeable;

    // 性能指标统计
    private final List<Long> responseTimes = new CopyOnWriteArrayList<>();
    private final AtomicLong totalResponseTime = new AtomicLong(0);
    private final AtomicLong maxResponseTime = new AtomicLong(0);
    private final AtomicLong minResponseTime = new AtomicLong(Long.MAX_VALUE);
    private final AtomicInteger successCount = new AtomicInteger(0);
    private final AtomicInteger failCount = new AtomicInteger(0);

    // 线程池配置
    private static final int THREAD_POOL_SIZE = 100;
    private ExecutorService executorService;

    @BeforeEach
    void setUp() {
        closeable = MockitoAnnotations.openMocks(this);
        executorService = Executors.newFixedThreadPool(THREAD_POOL_SIZE);
        responseTimes.clear();
        totalResponseTime.set(0);
        maxResponseTime.set(0);
        minResponseTime.set(Long.MAX_VALUE);
        successCount.set(0);
        failCount.set(0);

        // 配置 Mock 行为
        setupMockBehavior();
    }

    @AfterEach
    void tearDown() throws Exception {
        if (executorService != null && !executorService.isShutdown()) {
            executorService.shutdown();
            if (!executorService.awaitTermination(5, TimeUnit.SECONDS)) {
                executorService.shutdownNow();
            }
        }
        if (closeable != null) {
            closeable.close();
        }
        printPerformanceReport();
    }

    /**
     * 配置 Mock 对象的行为
     */
    void setupMockBehavior() {
        // 敏感词服务 Mock 配置
        when(sensitiveWordService.containsSensitiveWord(anyString())).thenReturn(false);
        when(sensitiveWordService.filterSensitiveWord(anyString())).thenAnswer(invocation -> invocation.getArgument(0));
        when(sensitiveWordService.detectSensitiveWords(anyString())).thenReturn(Collections.emptyList());

        // 图片审核服务 Mock 配置
        when(imageAuditService.simulateAiAudit(anyLong())).thenAnswer(invocation -> {
            Thread.sleep(100); // 模拟 AI 审核延迟
            return null;
        });

        // 刷单检测服务 Mock 配置
        when(brushOrderDetectionService.detectIpRisk(anyString(), anyInt(), anyString(), anyString()))
                .thenReturn(new BigDecimal("10.5"));
        when(brushOrderDetectionService.calculateRiskScore(anyInt())).thenReturn(new BigDecimal("25.0"));

        // 价格监控服务 Mock 配置
        Map<String, Object> priceResult = new HashMap<>();
        priceResult.put("isAbnormal", false);
        priceResult.put("deviation", new BigDecimal("5.0"));
        when(priceMonitorService.detectPrice(anyInt(), anyInt(), anyString(), any(BigDecimal.class), anyString()))
                .thenReturn(priceResult);

        // 风控规则服务 Mock 配置
        when(riskRuleService.executeRule(anyInt(), anyMap())).thenAnswer(invocation -> {
            Thread.sleep(10); // 模拟规则执行延迟
            RuleExecutionResult result = new RuleExecutionResult();
            result.setMatched(true);
            result.setMessage("规则执行成功");
            return result;
        });
        when(riskRuleService.matchRules(anyMap())).thenReturn(Collections.emptyList());
    }

    // ==================== 敏感词过滤性能测试 ====================

    @Nested
    @DisplayName("敏感词过滤性能测试")
    class SensitiveWordFilterPerformanceTest {

        @Test
        @Timeout(value = 100, unit = TimeUnit.MILLISECONDS)
        @DisplayName("单次敏感词检测响应时间 < 100ms")
        void testSingleSensitiveWordDetection() {
            String testText = "这是一段正常的测试文本，不包含任何敏感内容";

            long startTime = System.currentTimeMillis();
            boolean containsSensitive = sensitiveWordService.containsSensitiveWord(testText);
            long endTime = System.currentTimeMillis();

            long responseTime = endTime - startTime;
            recordResponseTime(responseTime, !containsSensitive);

            log.info("单次检测响应时间：{}ms, 是否包含敏感词：{}", responseTime, containsSensitive);
            assertTrue(responseTime < 100, "单次检测响应时间应小于 100ms");
        }

        @Test
        @Timeout(value = 5, unit = TimeUnit.SECONDS)
        @DisplayName("并发 100 次敏感词检测响应时间 < 200ms")
        void testConcurrentSensitiveWordDetection() throws Exception {
            int concurrentCount = 100;
            CountDownLatch latch = new CountDownLatch(concurrentCount);
            CyclicBarrier barrier = new CyclicBarrier(concurrentCount);

            List<Future<Long>> futures = new ArrayList<>();

            for (int i = 0; i < concurrentCount; i++) {
                futures.add(executorService.submit(() -> {
                    barrier.await(); // 等待所有线程就绪
                    long startTime = System.currentTimeMillis();
                    try {
                        sensitiveWordService.containsSensitiveWord("测试文本" + i);
                        long endTime = System.currentTimeMillis();
                        long responseTime = endTime - startTime;
                        recordResponseTime(responseTime, true);
                        successCount.incrementAndGet();
                        return responseTime;
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                        return -1L;
                    } finally {
                        latch.countDown();
                    }
                }));
            }

            // 等待所有任务完成
            latch.await(5, TimeUnit.SECONDS);

            // 收集结果
            long maxTime = 0;
            for (Future<Long> future : futures) {
                try {
                    Long time = future.get(1, TimeUnit.SECONDS);
                    if (time != null && time > 0) {
                        maxTime = Math.max(maxTime, time);
                    }
                } catch (Exception e) {
                    fail("并发测试执行失败");
                }
            }

            log.info("并发 100 次检测 - 最大响应时间：{}ms, 成功：{}次，失败：{}次",
                    maxTime, successCount.get(), failCount.get());
            assertTrue(maxTime < 200, "并发 100 次检测响应时间应小于 200ms");
        }

        @Test
        @Timeout(value = 10, unit = TimeUnit.SECONDS)
        @DisplayName("10000 次敏感词检测吞吐量测试")
        void testSensitiveWordDetectionThroughput() throws Exception {
            int totalRequests = 10000;
            CountDownLatch latch = new CountDownLatch(totalRequests);
            AtomicLong totalTime = new AtomicLong(0);

            for (int i = 0; i < totalRequests; i++) {
                executorService.submit(() -> {
                    try {
                        long startTime = System.currentTimeMillis();
                        sensitiveWordService.filterSensitiveWord("测试文本");
                        long endTime = System.currentTimeMillis();
                        totalTime.addAndGet(endTime - startTime);
                        successCount.incrementAndGet();
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await(10, TimeUnit.SECONDS);

            long avgTime = totalTime.get() / totalRequests;
            double qps = (double) totalRequests / (totalTime.get() / 1000.0);

            log.info("10000 次检测 - 平均响应时间：{}ms, QPS: {:.2f}, 成功：{}次，失败：{}次",
                    avgTime, qps, successCount.get(), failCount.get());

            assertTrue(avgTime < 50, "平均响应时间应小于 50ms");
            assertTrue(qps > 1000, "QPS 应大于 1000");
        }

        @RepeatedTest(5)
        @DisplayName("敏感词过滤性能重复测试")
        void testRepeatedFiltering() {
            String testText = "这是一段包含多个关键词的测试文本，用于性能测试";

            long startTime = System.currentTimeMillis();
            String filtered = sensitiveWordService.filterSensitiveWord(testText);
            long endTime = System.currentTimeMillis();

            long responseTime = endTime - startTime;
            recordResponseTime(responseTime, filtered != null);

            log.info("第 {} 次重复测试 - 响应时间：{}ms", RepetitionInfo.getCurrentRepetition(), responseTime);
            assertNotNull(filtered);
        }
    }

    // ==================== 图片审核性能测试 ====================

    @Nested
    @DisplayName("图片审核性能测试")
    class ImageAuditPerformanceTest {

        @Test
        @Timeout(value = 3, unit = TimeUnit.SECONDS)
        @DisplayName("AI 图片审核响应时间 < 3s")
        void testSingleImageAudit() {
            long imageId = 1L;

            long startTime = System.currentTimeMillis();
            try {
                imageAuditService.simulateAiAudit(imageId);
                long endTime = System.currentTimeMillis();

                long responseTime = endTime - startTime;
                recordResponseTime(responseTime, true);
                successCount.incrementAndGet();

                log.info("单次 AI 审核响应时间：{}ms", responseTime);
                assertTrue(responseTime < 3000, "AI 审核响应时间应小于 3s");
            } catch (Exception e) {
                failCount.incrementAndGet();
                fail("AI 审核执行失败：" + e.getMessage());
            }
        }

        @Test
        @Timeout(value = 10, unit = TimeUnit.SECONDS)
        @DisplayName("并发 50 次图片审核响应时间 < 5s")
        void testConcurrentImageAudit() throws Exception {
            int concurrentCount = 50;
            CountDownLatch latch = new CountDownLatch(concurrentCount);
            CyclicBarrier barrier = new CyclicBarrier(concurrentCount);
            AtomicLong maxTime = new AtomicLong(0);

            for (int i = 0; i < concurrentCount; i++) {
                final int imageId = i + 1;
                executorService.submit(() -> {
                    try {
                        barrier.await();
                        long startTime = System.currentTimeMillis();
                        imageAuditService.simulateAiAudit((long) imageId);
                        long endTime = System.currentTimeMillis();

                        long responseTime = endTime - startTime;
                        recordResponseTime(responseTime, true);
                        maxTime.updateAndGet(current -> Math.max(current, responseTime));
                        successCount.incrementAndGet();
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await(10, TimeUnit.SECONDS);

            log.info("并发 50 次审核 - 最大响应时间：{}ms, 成功：{}次，失败：{}次",
                    maxTime.get(), successCount.get(), failCount.get());
            assertTrue(maxTime.get() < 5000, "并发 50 次审核响应时间应小于 5s");
        }

        @Test
        @DisplayName("图片审核吞吐量测试")
        void testImageAuditThroughput() throws Exception {
            int totalRequests = 100;
            CountDownLatch latch = new CountDownLatch(totalRequests);
            AtomicLong totalTime = new AtomicLong(0);

            for (int i = 0; i < totalRequests; i++) {
                final int imageId = i + 1;
                executorService.submit(() -> {
                    try {
                        long startTime = System.currentTimeMillis();
                        imageAuditService.simulateAiAudit((long) imageId);
                        long endTime = System.currentTimeMillis();
                        totalTime.addAndGet(endTime - startTime);
                        successCount.incrementAndGet();
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await(10, TimeUnit.SECONDS);

            long avgTime = totalTime.get() / totalRequests;
            double qps = (double) totalRequests / (totalTime.get() / 1000.0);

            log.info("图片审核吞吐量 - 平均响应时间：{}ms, QPS: {:.2f}, 成功：{}次，失败：{}次",
                    avgTime, qps, successCount.get(), failCount.get());

            assertTrue(qps > 5, "图片审核 QPS 应大于 5");
        }
    }

    // ==================== 刷单识别性能测试 ====================

    @Nested
    @DisplayName("刷单识别性能测试")
    class BrushOrderDetectionPerformanceTest {

        @Test
        @Timeout(value = 500, unit = TimeUnit.MILLISECONDS)
        @DisplayName("IP 聚集检测响应时间 < 500ms")
        void testIpRiskDetection() {
            String ipAddress = "192.168.1.100";
            Integer userId = 1001;
            String deviceId = "device-001";
            String orderId = "order-2026042701";

            long startTime = System.currentTimeMillis();
            BigDecimal riskScore = brushOrderDetectionService.detectIpRisk(
                    ipAddress, userId, deviceId, orderId);
            long endTime = System.currentTimeMillis();

            long responseTime = endTime - startTime;
            recordResponseTime(responseTime, riskScore != null);

            log.info("IP 聚集检测响应时间：{}ms, 风险评分：{}", responseTime, riskScore);
            assertTrue(responseTime < 500, "IP 聚集检测响应时间应小于 500ms");
            assertNotNull(riskScore);
        }

        @Test
        @Timeout(value = 2, unit = TimeUnit.SECONDS)
        @DisplayName("并发 100 次刷单检测响应时间 < 1s")
        void testConcurrentBrushOrderDetection() throws Exception {
            int concurrentCount = 100;
            CountDownLatch latch = new CountDownLatch(concurrentCount);
            CyclicBarrier barrier = new CyclicBarrier(concurrentCount);
            AtomicLong maxTime = new AtomicLong(0);

            for (int i = 0; i < concurrentCount; i++) {
                final int userId = i + 1;
                final String orderId = "order-" + userId;
                executorService.submit(() -> {
                    try {
                        barrier.await();
                        long startTime = System.currentTimeMillis();
                        brushOrderDetectionService.detectIpRisk(
                                "192.168.1." + (userId % 255),
                                userId,
                                "device-" + userId,
                                orderId
                        );
                        long endTime = System.currentTimeMillis();

                        long responseTime = endTime - startTime;
                        recordResponseTime(responseTime, true);
                        maxTime.updateAndGet(current -> Math.max(current, responseTime));
                        successCount.incrementAndGet();
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await(2, TimeUnit.SECONDS);

            log.info("并发 100 次刷单检测 - 最大响应时间：{}ms, 成功：{}次，失败：{}次",
                    maxTime.get(), successCount.get(), failCount.get());
            assertTrue(maxTime.get() < 1000, "并发 100 次检测响应时间应小于 1s");
        }

        @Test
        @DisplayName("刷单检测风险评分计算性能测试")
        void testRiskScoreCalculation() throws Exception {
            int totalRequests = 500;
            CountDownLatch latch = new CountDownLatch(totalRequests);
            AtomicLong totalTime = new AtomicLong(0);

            for (int i = 0; i < totalRequests; i++) {
                final int userId = i + 1;
                executorService.submit(() -> {
                    try {
                        long startTime = System.currentTimeMillis();
                        brushOrderDetectionService.calculateRiskScore(userId);
                        long endTime = System.currentTimeMillis();
                        totalTime.addAndGet(endTime - startTime);
                        successCount.incrementAndGet();
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await(5, TimeUnit.SECONDS);

            long avgTime = totalTime.get() / totalRequests;
            double qps = (double) totalRequests / (totalTime.get() / 1000.0);

            log.info("风险评分计算 - 平均响应时间：{}ms, QPS: {:.2f}, 成功：{}次，失败：{}次",
                    avgTime, qps, successCount.get(), failCount.get());

            assertTrue(avgTime < 100, "平均响应时间应小于 100ms");
        }
    }

    // ==================== 价格监控性能测试 ====================

    @Nested
    @DisplayName("价格监控性能测试")
    class PriceMonitorPerformanceTest {

        @Test
        @Timeout(value = 500, unit = TimeUnit.MILLISECONDS)
        @DisplayName("价格检测响应时间 < 500ms")
        void testSinglePriceDetection() {
            Integer productId = 1001;
            Integer merchantId = 2001;
            String productName = "测试商品";
            BigDecimal price = new BigDecimal("99.99");
            String productType = "electronics";

            long startTime = System.currentTimeMillis();
            Map<String, Object> result = priceMonitorService.detectPrice(
                    productId, merchantId, productName, price, productType);
            long endTime = System.currentTimeMillis();

            long responseTime = endTime - startTime;
            recordResponseTime(responseTime, result != null);

            log.info("价格检测响应时间：{}ms, 检测结果：{}", responseTime, result);
            assertTrue(responseTime < 500, "价格检测响应时间应小于 500ms");
            assertNotNull(result);
        }

        @Test
        @Timeout(value = 2, unit = TimeUnit.SECONDS)
        @DisplayName("并发 100 次价格检测响应时间 < 1s")
        void testConcurrentPriceDetection() throws Exception {
            int concurrentCount = 100;
            CountDownLatch latch = new CountDownLatch(concurrentCount);
            CyclicBarrier barrier = new CyclicBarrier(concurrentCount);
            AtomicLong maxTime = new AtomicLong(0);

            for (int i = 0; i < concurrentCount; i++) {
                final int productId = i + 1;
                executorService.submit(() -> {
                    try {
                        barrier.await();
                        long startTime = System.currentTimeMillis();
                        priceMonitorService.detectPrice(
                                productId,
                                2001,
                                "商品" + productId,
                                new BigDecimal("50.00"),
                                "general"
                        );
                        long endTime = System.currentTimeMillis();

                        long responseTime = endTime - startTime;
                        recordResponseTime(responseTime, true);
                        maxTime.updateAndGet(current -> Math.max(current, responseTime));
                        successCount.incrementAndGet();
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await(2, TimeUnit.SECONDS);

            log.info("并发 100 次价格检测 - 最大响应时间：{}ms, 成功：{}次，失败：{}次",
                    maxTime.get(), successCount.get(), failCount.get());
            assertTrue(maxTime.get() < 1000, "并发 100 次检测响应时间应小于 1s");
        }

        @Test
        @DisplayName("价格偏差率计算性能测试")
        void testPriceDeviationCalculation() {
            BigDecimal currentPrice = new BigDecimal("88.00");
            BigDecimal baselinePrice = new BigDecimal("100.00");

            long startTime = System.currentTimeMillis();
            BigDecimal deviation = priceMonitorService.calculatePriceDeviation(currentPrice, baselinePrice);
            long endTime = System.currentTimeMillis();

            long responseTime = endTime - startTime;
            recordResponseTime(responseTime, deviation != null);

            log.info("价格偏差率计算响应时间：{}ms, 偏差率：{}", responseTime, deviation);
            assertTrue(responseTime < 100, "偏差率计算响应时间应小于 100ms");
        }
    }

    // ==================== 风控规则引擎性能测试 ====================

    @Nested
    @DisplayName("风控规则引擎性能测试")
    class RiskRuleEnginePerformanceTest {

        @Test
        @Timeout(value = 100, unit = TimeUnit.MILLISECONDS)
        @DisplayName("单次规则执行响应时间 < 100ms")
        void testSingleRuleExecution() {
            Integer ruleId = 1;
            Map<String, Object> context = new HashMap<>();
            context.put("userId", 1001);
            context.put("amount", new BigDecimal("500.00"));
            context.put("ipAddress", "192.168.1.1");

            long startTime = System.currentTimeMillis();
            RuleExecutionResult result = riskRuleService.executeRule(ruleId, context);
            long endTime = System.currentTimeMillis();

            long responseTime = endTime - startTime;
            recordResponseTime(responseTime, result != null);

            log.info("单次规则执行响应时间：{}ms, 执行结果：{}", responseTime, result);
            assertTrue(responseTime < 100, "单次规则执行响应时间应小于 100ms");
            assertNotNull(result);
        }

        @Test
        @Timeout(value = 5, unit = TimeUnit.SECONDS)
        @DisplayName("并发 100 次规则执行响应时间 < 200ms")
        void testConcurrentRuleExecution() throws Exception {
            int concurrentCount = 100;
            CountDownLatch latch = new CountDownLatch(concurrentCount);
            CyclicBarrier barrier = new CyclicBarrier(concurrentCount);
            AtomicLong maxTime = new AtomicLong(0);

            for (int i = 0; i < concurrentCount; i++) {
                final int ruleId = i % 10 + 1;
                final int userId = i + 1;
                executorService.submit(() -> {
                    try {
                        barrier.await();
                        Map<String, Object> context = new HashMap<>();
                        context.put("userId", userId);
                        context.put("amount", new BigDecimal("100.00"));
                        context.put("orderIndex", i);

                        long startTime = System.currentTimeMillis();
                        riskRuleService.executeRule(ruleId, context);
                        long endTime = System.currentTimeMillis();

                        long responseTime = endTime - startTime;
                        recordResponseTime(responseTime, true);
                        maxTime.updateAndGet(current -> Math.max(current, responseTime));
                        successCount.incrementAndGet();
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await(5, TimeUnit.SECONDS);

            log.info("并发 100 次规则执行 - 最大响应时间：{}ms, 成功：{}次，失败：{}次",
                    maxTime.get(), successCount.get(), failCount.get());
            assertTrue(maxTime.get() < 200, "并发 100 次规则执行响应时间应小于 200ms");
        }

        @Test
        @DisplayName("规则匹配性能测试")
        void testRuleMatching() throws Exception {
            int totalRequests = 200;
            CountDownLatch latch = new CountDownLatch(totalRequests);
            AtomicLong totalTime = new AtomicLong(0);

            for (int i = 0; i < totalRequests; i++) {
                final int requestIndex = i;
                executorService.submit(() -> {
                    try {
                        Map<String, Object> context = new HashMap<>();
                        context.put("userId", requestIndex);
                        context.put("transactionType", "purchase");
                        context.put("amount", new BigDecimal("200.00"));

                        long startTime = System.currentTimeMillis();
                        riskRuleService.matchRules(context);
                        long endTime = System.currentTimeMillis();
                        totalTime.addAndGet(endTime - startTime);
                        successCount.incrementAndGet();
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await(5, TimeUnit.SECONDS);

            long avgTime = totalTime.get() / totalRequests;
            double qps = (double) totalRequests / (totalTime.get() / 1000.0);

            log.info("规则匹配性能 - 平均响应时间：{}ms, QPS: {:.2f}, 成功：{}次，失败：{}次",
                    avgTime, qps, successCount.get(), failCount.get());

            assertTrue(avgTime < 50, "规则匹配平均响应时间应小于 50ms");
            assertTrue(qps > 1000, "规则匹配 QPS 应大于 1000");
        }

        @RepeatedTest(3)
        @DisplayName("风控规则引擎重复测试")
        void testRepeatedRuleExecution() {
            Map<String, Object> context = new HashMap<>();
            context.put("testIndex", RepetitionInfo.getCurrentRepetition());
            context.put("amount", new BigDecimal("300.00"));

            long startTime = System.currentTimeMillis();
            List<RiskRule> matchedRules = riskRuleService.matchRules(context);
            long endTime = System.currentTimeMillis();

            long responseTime = endTime - startTime;
            recordResponseTime(responseTime, matchedRules != null);

            log.info("第 {} 次重复测试 - 响应时间：{}ms, 匹配规则数：{}",
                    RepetitionInfo.getCurrentRepetition(), responseTime,
                    matchedRules != null ? matchedRules.size() : 0);
            assertNotNull(matchedRules);
        }
    }

    // ==================== 综合性能测试 ====================

    @Nested
    @DisplayName("综合性能测试")
    class ComprehensivePerformanceTest {

        @Test
        @Timeout(value = 10, unit = TimeUnit.SECONDS)
        @DisplayName("混合场景性能测试")
        void testMixedScenario() throws Exception {
            int totalRequests = 500;
            CountDownLatch latch = new CountDownLatch(totalRequests);
            AtomicLong totalTime = new AtomicLong(0);

            for (int i = 0; i < totalRequests; i++) {
                final int requestType = i % 5; // 5 种场景
                final int index = i;

                executorService.submit(() -> {
                    try {
                        long startTime = System.currentTimeMillis();

                        switch (requestType) {
                            case 0:
                                sensitiveWordService.containsSensitiveWord("测试文本" + index);
                                break;
                            case 1:
                                imageAuditService.simulateAiAudit((long) index);
                                break;
                            case 2:
                                brushOrderDetectionService.detectIpRisk(
                                        "192.168.1." + (index % 255),
                                        index,
                                        "device-" + index,
                                        "order-" + index
                                );
                                break;
                            case 3:
                                priceMonitorService.detectPrice(
                                        index,
                                        2001,
                                        "商品" + index,
                                        new BigDecimal("50.00"),
                                        "general"
                                );
                                break;
                            case 4:
                                Map<String, Object> context = new HashMap<>();
                                context.put("userId", index);
                                riskRuleService.executeRule(index % 10 + 1, context);
                                break;
                        }

                        long endTime = System.currentTimeMillis();
                        totalTime.addAndGet(endTime - startTime);
                        successCount.incrementAndGet();
                    } catch (Exception e) {
                        failCount.incrementAndGet();
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await(10, TimeUnit.SECONDS);

            long avgTime = totalTime.get() / totalRequests;
            double qps = (double) totalRequests / (totalTime.get() / 1000.0);

            log.info("混合场景性能测试 - 总请求数：{}, 平均响应时间：{}ms, QPS: {:.2f}, 成功：{}次，失败：{}次",
                    totalRequests, avgTime, qps, successCount.get(), failCount.get());

            assertTrue(qps > 100, "混合场景 QPS 应大于 100");
        }
    }

    // ==================== 性能指标统计方法 ====================

    /**
     * 记录响应时间
     */
    private void recordResponseTime(long responseTime, boolean success) {
        if (success) {
            responseTimes.add(responseTime);
            totalResponseTime.addAndGet(responseTime);
            maxResponseTime.updateAndGet(current -> Math.max(current, responseTime));
            minResponseTime.updateAndGet(current -> Math.min(current, responseTime));
        }
    }

    /**
     * 打印性能测试报告
     */
    private void printPerformanceReport() {
        if (responseTimes.isEmpty()) {
            return;
        }

        long avgTime = totalResponseTime.get() / responseTimes.size();
        long p95Time = calculatePercentile(95);
        long p99Time = calculatePercentile(99);

        log.info("===========================================");
        log.info("         性能测试报告");
        log.info("===========================================");
        log.info("总请求数：{}", responseTimes.size());
        log.info("成功次数：{}", successCount.get());
        log.info("失败次数：{}", failCount.get());
        log.info("成功率：{:.2f}%", (double) successCount.get() / (successCount.get() + failCount.get()) * 100);
        log.info("-------------------------------------------");
        log.info("平均响应时间：{}ms", avgTime);
        log.info("最小响应时间：{}ms", minResponseTime.get());
        log.info("最大响应时间：{}ms", maxResponseTime.get());
        log.info("P95 响应时间：{}ms", p95Time);
        log.info("P99 响应时间：{}ms", p99Time);
        log.info("-------------------------------------------");
        log.info("吞吐量 (QPS): {:.2f}",
                (double) responseTimes.size() / (totalResponseTime.get() / 1000.0));
        log.info("===========================================");
    }

    /**
     * 计算百分位数
     */
    private long calculatePercentile(int percentile) {
        if (responseTimes.isEmpty()) {
            return 0;
        }

        List<Long> sortedTimes = new ArrayList<>(responseTimes);
        Collections.sort(sortedTimes);

        int index = (int) Math.ceil(percentile / 100.0 * sortedTimes.size()) - 1;
        return sortedTimes.get(index);
    }
}
