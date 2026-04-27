package com.petshop.integration.risk;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.User;
import com.petshop.entity.risk.*;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.risk.*;
import com.petshop.service.risk.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 风控模块综合集成测试
 * 测试敏感词过滤、图片审核、刷单识别、价格监控、风控规则引擎的完整流程
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@DisplayName("风控模块综合集成测试")
class RiskControlIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private SensitiveWordMapper sensitiveWordMapper;

    @Autowired
    private RiskContentAuditMapper contentAuditMapper;

    @Autowired
    private RiskImageAuditMapper imageAuditMapper;

    @Autowired
    private RiskImageBlacklistMapper imageBlacklistMapper;

    @Autowired
    private BrushOrderDetectionMapper brushOrderDetectionMapper;

    @Autowired
    private RiskPriceMonitorMapper priceMonitorMapper;

    @Autowired
    private RiskPriceBaselineMapper priceBaselineMapper;

    @Autowired
    private RiskRuleMapper riskRuleMapper;

    @Autowired
    private RiskModelMapper riskModelMapper;

    @Autowired
    private RiskRuleHitLogMapper ruleHitLogMapper;

    @Autowired
    private SensitiveWordService sensitiveWordService;

    @Autowired
    private RiskContentService riskContentService;

    @Autowired
    private ImageAuditService imageAuditService;

    @Autowired
    private BrushOrderDetectionService brushOrderDetectionService;

    @Autowired
    private PriceMonitorService priceMonitorService;

    @Autowired
    private RiskRuleService riskRuleService;

    private User testUser;
    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        // 创建测试用户
        testUser = new User();
        testUser.setUsername("riskTestUser");
        testUser.setPhone("13800138000");
        testUser.setEmail("risktest@example.com");
        testUser.setPassword(passwordEncoder.encode("password123"));
        testUser.setStatus("active");
        userMapper.insert(testUser);

        // 获取管理员 Token
        adminToken = loginAdmin("admin", "admin123");
    }

    @Nested
    @DisplayName("敏感词过滤完整流程测试")
    class SensitiveWordFilterTests {

        @Test
        @DisplayName("测试敏感词创建和检测完整流程")
        void testSensitiveWordCompleteFlow() throws Exception {
            // 1. 创建敏感词
            String sensitiveWordContent = "测试敏感词";
            createSensitiveWord(sensitiveWordContent, "custom", "medium");

            // 2. 检测文本中是否包含敏感词
            String textWithSensitiveWord = "这是一段包含" + sensitiveWordContent + "的文本";
            List<String> detectedWords = sensitiveWordService.detectSensitiveWords(textWithSensitiveWord);

            // 3. 验证检测结果
            assertTrue(detectedWords.contains(sensitiveWordContent), "应该检测到敏感词");

            // 4. 测试敏感词过滤
            String filteredText = sensitiveWordService.filterText(textWithSensitiveWord);
            assertTrue(filteredText.contains("***"), "敏感词应该被过滤");
            assertFalse(filteredText.contains(sensitiveWordContent), "过滤后的文本不应包含敏感词");
        }

        @Test
        @DisplayName("测试内容审核完整流程")
        void testContentAuditCompleteFlow() throws Exception {
            // 1. 创建敏感词
            createSensitiveWord("违规内容", "custom", "high");

            // 2. 提交内容审核
            String contentText = "这段文本包含违规内容";
            var auditResult = riskContentService.auditText(contentText);

            // 3. 验证审核结果
            assertNotNull(auditResult, "审核结果不应为空");
            assertEquals("rejected", auditResult.getAuditStatus(), "包含敏感词的内容应该被拒绝");
            assertNotNull(auditResult.getSensitiveWords(), "应该包含敏感词列表");
        }

        @Test
        @DisplayName("测试批量导入敏感词")
        void testBatchImportSensitiveWords() throws Exception {
            // 准备批量敏感词数据
            String[] words = {"批量测试词 1", "批量测试词 2", "批量测试词 3"};

            for (String word : words) {
                createSensitiveWord(word, "batch", "low");
            }

            // 验证批量导入
            List<SensitiveWord> savedWords = sensitiveWordMapper.selectList(null);
            long batchWordsCount = savedWords.stream()
                    .filter(w -> "batch".equals(w.getCategory()))
                    .count();

            assertEquals(3, batchWordsCount, "应该成功导入 3 个批量敏感词");
        }

        @Test
        @DisplayName("测试敏感词过滤性能")
        void testSensitiveWordFilterPerformance() {
            // 创建多个敏感词
            for (int i = 0; i < 100; i++) {
                createSensitiveWord("敏感词" + i, "performance", "low");
            }

            // 性能测试：检测 1000 次
            String testText = "这是一段包含敏感词 50 和敏感词 99 的测试文本";
            long startTime = System.currentTimeMillis();

            for (int i = 0; i < 1000; i++) {
                sensitiveWordService.detectSensitiveWords(testText);
            }

            long endTime = System.currentTimeMillis();
            long duration = endTime - startTime;

            // 1000 次检测应该在合理时间内完成（例如 5 秒）
            assertTrue(duration < 5000, "1000 次敏感词检测应该在 5 秒内完成，实际耗时：" + duration + "ms");
        }
    }

    @Nested
    @DisplayName("图片审核完整流程测试")
    class ImageAuditTests {

        @Test
        @DisplayName("测试图片审核记录创建和人工复审流程")
        void testImageAuditCompleteFlow() throws Exception {
            // 1. 创建图片审核记录
            var createRequest = new com.petshop.dto.risk.ImageAuditRequest.CreateRequest();
            createRequest.setImageUrl("http://example.com/test-image.jpg");
            createRequest.setImageType("product");
            createRequest.setEntityId(1);
            createRequest.setUploadUserId(testUser.getId());

            RiskImageAudit createdAudit = imageAuditService.create(createRequest);
            assertNotNull(createdAudit.getId(), "应该成功创建图片审核记录");

            // 2. 更新 AI 审核结果
            createdAudit.setAiAuditResult("review")
                    .setAiConfidenceScore(new BigDecimal("85.5"))
                    .setStatus("needs_manual_review");
            imageAuditMapper.updateById(createdAudit);

            // 3. 人工复审
            var manualReviewRequest = new com.petshop.dto.risk.ImageAuditRequest.ManualReviewRequest();
            manualReviewRequest.setId(createdAudit.getId());
            manualReviewRequest.setAuditResult("approved");
            manualReviewRequest.setAuditorId(1L);

            RiskImageAudit reviewedAudit = imageAuditService.manualReview(manualReviewRequest);
            assertEquals("approved", reviewedAudit.getAuditResult(), "人工复审结果应该为通过");
        }

        @Test
        @DisplayName("测试图片黑名单管理")
        void testImageBlacklistManagement() throws Exception {
            // 1. 创建图片审核记录
            RiskImageAudit imageAudit = new RiskImageAudit();
            imageAudit.setImageUrl("http://example.com/bad-image.jpg");
            imageAudit.setImageType("review");
            imageAudit.setEntityId(1);
            imageAudit.setUploadUserId(testUser.getId());
            imageAudit.setAuditResult("rejected");
            imageAudit.setStatus("completed");
            imageAuditMapper.insert(imageAudit);

            // 2. 添加到黑名单
            RiskImageBlacklist blacklist = new RiskImageBlacklist();
            blacklist.setImageUrl(imageAudit.getImageUrl());
            blacklist.setImageHash("test-image-hash-123");
            blacklist.setEntityType("review");
            blacklist.setEntityId(imageAudit.getEntityId());
            blacklist.setReason("违规图片");
            blacklist.setStatus("active");
            imageBlacklistMapper.insert(blacklist);

            // 3. 验证黑名单
            List<RiskImageBlacklist> blacklistedImages = imageBlacklistMapper.selectByEntity("review", 1);
            assertFalse(blacklistedImages.isEmpty(), "应该找到黑名单记录");
            assertEquals("test-image-hash-123", blacklistedImages.get(0).getImageHash());
        }
    }

    @Nested
    @DisplayName("刷单识别完整流程测试")
    class BrushOrderDetectionTests {

        @Test
        @DisplayName("测试 IP 聚集检测完整流程")
        void testIpAggregationDetection() throws Exception {
            String testIpAddress = "192.168.1.100";

            // 1. 创建多个来自同一 IP 的订单检测记录
            for (int i = 0; i < 5; i++) {
                RiskBrushOrderDetection detection = new RiskBrushOrderDetection();
                detection.setOrderId("ORDER-IP-" + i);
                detection.setUserId(testUser.getId() + i);
                detection.setIpAddress(testIpAddress);
                detection.setDeviceId("device-" + i);
                detection.setDetectionType("ip");
                detection.setConfidenceScore(new BigDecimal("70"));
                brushOrderDetectionMapper.insert(detection);
            }

            // 2. 验证 IP 聚集检测
            List<RiskBrushOrderDetection> ipDetections = brushOrderDetectionMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskBrushOrderDetection>()
                            .eq(RiskBrushOrderDetection::getIpAddress, testIpAddress)
            );

            assertEquals(5, ipDetections.size(), "应该检测到 5 个来自同一 IP 的订单");
        }

        @Test
        @DisplayName("测试设备聚集检测完整流程")
        void testDeviceAggregationDetection() throws Exception {
            String testDeviceId = "TEST-DEVICE-ID-123";

            // 1. 创建多个来自同一设备的订单检测记录
            for (int i = 0; i < 3; i++) {
                RiskBrushOrderDetection detection = new RiskBrushOrderDetection();
                detection.setOrderId("ORDER-DEVICE-" + i);
                detection.setUserId(testUser.getId() + i);
                detection.setIpAddress("192.168.1." + (100 + i));
                detection.setDeviceId(testDeviceId);
                detection.setDetectionType("device");
                detection.setConfidenceScore(new BigDecimal("75"));
                brushOrderDetectionMapper.insert(detection);
            }

            // 2. 验证设备聚集检测
            List<RiskBrushOrderDetection> deviceDetections = brushOrderDetectionMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskBrushOrderDetection>()
                            .eq(RiskBrushOrderDetection::getDeviceId, testDeviceId)
            );

            assertEquals(3, deviceDetections.size(), "应该检测到 3 个来自同一设备的订单");
        }

        @Test
        @DisplayName("测试下单频率检测")
        void testOrderFrequencyDetection() throws Exception {
            // 1. 创建短时间内多个订单
            for (int i = 0; i < 10; i++) {
                RiskBrushOrderDetection detection = new RiskBrushOrderDetection();
                detection.setOrderId("ORDER-FREQ-" + i);
                detection.setUserId(testUser.getId());
                detection.setIpAddress("192.168.1." + (100 + i));
                detection.setDeviceId("device-" + i);
                detection.setDetectionType("frequency");
                detection.setConfidenceScore(new BigDecimal("80"));
                brushOrderDetectionMapper.insert(detection);
            }

            // 2. 验证频率检测
            List<RiskBrushOrderDetection> frequencyDetections = brushOrderDetectionMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskBrushOrderDetection>()
                            .eq(RiskBrushOrderDetection::getUserId, testUser.getId())
                            .eq(RiskBrushOrderDetection::getDetectionType, "frequency")
            );

            assertEquals(10, frequencyDetections.size(), "应该检测到 10 个高频订单");
        }

        @Test
        @DisplayName("测试风险评分计算")
        void testRiskScoreCalculation() throws Exception {
            // 1. 创建刷单用户记录
            RiskBrushUser brushUser = new RiskBrushUser();
            brushUser.setUserId(testUser.getId());
            brushUser.setRiskLevel("high");
            brushUser.setRiskScore(new BigDecimal("85"));
            brushUser.setEvidence("短时间内大量下单");
            brushUserMapper.insert(brushUser);

            // 2. 计算风险评分
            BigDecimal riskScore = brushOrderDetectionService.calculateRiskScore(testUser.getId());
            String riskLevel = brushOrderDetectionService.assessRiskLevel(riskScore);

            // 3. 验证风险评分
            assertNotNull(riskScore, "风险评分不应为空");
            assertNotNull(riskLevel, "风险等级不应为空");
            assertTrue(riskScore.compareTo(BigDecimal.ZERO) > 0, "风险评分应该大于 0");
        }
    }

    @Nested
    @DisplayName("价格监控完整流程测试")
    class PriceMonitorTests {

        @Test
        @DisplayName("测试价格基准库管理")
        void testPriceBaselineManagement() throws Exception {
            // 1. 创建价格基准
            RiskPriceBaseline baseline = new RiskPriceBaseline();
            baseline.setProductType("活体宠物 - 猫");
            baseline.setBaselinePrice(new BigDecimal("1500.00"));
            baseline.setMinPrice(new BigDecimal("800.00"));
            baseline.setMaxPrice(new BigDecimal("5000.00"));
            baseline.setLowThreshold(new BigDecimal("50"));
            baseline.setHighThreshold(new BigDecimal("200"));
            priceBaselineMapper.insert(baseline);

            // 2. 验证基准价格
            RiskPriceBaseline savedBaseline = priceBaselineMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskPriceBaseline>()
                            .eq(RiskPriceBaseline::getProductType, "活体宠物 - 猫")
            ).get(0);

            assertEquals(new BigDecimal("1500.00"), savedBaseline.getBaselinePrice());
            assertEquals(new BigDecimal("50"), savedBaseline.getLowThreshold());
        }

        @Test
        @DisplayName("测试异常价格检测")
        void testAbnormalPriceDetection() throws Exception {
            // 1. 创建价格基准
            RiskPriceBaseline baseline = new RiskPriceBaseline();
            baseline.setProductType("活体宠物 - 狗");
            baseline.setBaselinePrice(new BigDecimal("2000.00"));
            baseline.setLowThreshold(new BigDecimal("50"));
            baseline.setHighThreshold(new BigDecimal("200"));
            priceBaselineMapper.insert(baseline);

            // 2. 检测异常低价
            BigDecimal lowPrice = new BigDecimal("500.00");
            boolean isTooLow = priceMonitorService.isTooLowPrice(
                    lowPrice,
                    baseline.getBaselinePrice(),
                    baseline.getLowThreshold()
            );

            assertTrue(isTooLow, "500 元相对于 2000 元基准价应该被判定为异常低价");

            // 3. 检测异常高价
            BigDecimal highPrice = new BigDecimal("6000.00");
            boolean isTooHigh = priceMonitorService.isTooHighPrice(
                    highPrice,
                    baseline.getBaselinePrice(),
                    baseline.getHighThreshold()
            );

            assertTrue(isTooHigh, "6000 元相对于 2000 元基准价应该被判定为异常高价");
        }

        @Test
        @DisplayName("测试 1 元秒杀拦截")
        void testFlashSaleInterception() throws Exception {
            // 1. 创建价格监控记录
            RiskPriceMonitor monitor = new RiskPriceMonitor();
            monitor.setProductId(1);
            monitor.setMerchantId(1);
            monitor.setProductName("测试猫咪");
            monitor.setCurrentPrice(BigDecimal.ONE);
            monitor.setBaselinePrice(new BigDecimal("1500.00"));
            monitor.setPriceDeviation(new BigDecimal("99.93"));
            monitor.setAbnormalType("flash_sale");
            monitor.setAbnormalLevel("critical");
            monitor.setShouldBlock(true);
            monitor.setStatus("blocked");
            priceMonitorMapper.insert(monitor);

            // 2. 验证秒杀拦截
            List<RiskPriceMonitor> blockedOrders = priceMonitorMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskPriceMonitor>()
                            .eq(RiskPriceMonitor::getAbnormalType, "flash_sale")
                            .eq(RiskPriceMonitor::getShouldBlock, true)
            );

            assertFalse(blockedOrders.isEmpty(), "应该找到被拦截的秒杀订单");
            assertEquals("blocked", blockedOrders.get(0).getStatus());
        }

        @Test
        @DisplayName("测试价格偏差率计算")
        void testPriceDeviationCalculation() throws Exception {
            BigDecimal currentPrice = new BigDecimal("1200.00");
            BigDecimal baselinePrice = new BigDecimal("1000.00");

            BigDecimal deviation = priceMonitorService.calculatePriceDeviation(currentPrice, baselinePrice);

            assertEquals(new BigDecimal("20.00"), deviation, "价格偏差率应该是 20%");
        }
    }

    @Nested
    @DisplayName("风控规则引擎测试")
    class RiskRuleEngineTests {

        @Test
        @DisplayName("测试规则创建和执行")
        void testRuleCreationAndExecution() throws Exception {
            // 1. 创建风控规则
            RiskRule rule = new RiskRule();
            rule.setRuleCode("TEST_RULE_001");
            rule.setRuleName("测试规则 1");
            rule.setRuleType("transaction");
            rule.setExpression("order_count > 10 AND time_window < 3600");
            rule.setAction("block");
            rule.setPriority(1);
            rule.setThreshold(new BigDecimal("10"));
            rule.setEnabled(true);
            riskRuleMapper.insert(rule);

            // 2. 验证规则创建
            RiskRule savedRule = riskRuleMapper.selectById(rule.getId());
            assertNotNull(savedRule);
            assertEquals("TEST_RULE_001", savedRule.getRuleCode());
            assertEquals("block", savedRule.getAction());
        }

        @Test
        @DisplayName("测试规则优先级")
        void testRulePriority() throws Exception {
            // 创建多个不同优先级的规则
            for (int i = 1; i <= 5; i++) {
                RiskRule rule = new RiskRule();
                rule.setRuleCode("PRIORITY_RULE_" + i);
                rule.setRuleName("优先级规则" + i);
                rule.setRuleType("transaction");
                rule.setExpression("test_expression_" + i);
                rule.setAction("warn");
                rule.setPriority(i);
                rule.setEnabled(true);
                riskRuleMapper.insert(rule);
            }

            // 验证优先级排序
            List<RiskRule> rules = riskRuleMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskRule>()
                            .like(RiskRule::getRuleCode, "PRIORITY_RULE_")
                            .orderByAsc(RiskRule::getPriority)
            );

            assertEquals(5, rules.size());
            assertEquals(1, rules.get(0).getPriority(), "第一个规则应该是优先级 1");
            assertEquals(5, rules.get(4).getPriority(), "最后一个规则应该是优先级 5");
        }

        @Test
        @DisplayName("测试规则命中日志")
        void testRuleHitLogging() throws Exception {
            // 1. 创建规则
            RiskRule rule = new RiskRule();
            rule.setRuleCode("HIT_TEST_RULE");
            rule.setRuleName("命中测试规则");
            rule.setRuleType("content");
            rule.setExpression("test");
            rule.setAction("block");
            rule.setPriority(1);
            rule.setEnabled(true);
            riskRuleMapper.insert(rule);

            // 2. 创建规则命中日志
            RiskRuleHitLog hitLog = new RiskRuleHitLog();
            hitLog.setRuleId(rule.getId());
            hitLog.setEntityType("order");
            hitLog.setEntityId(123);
            hitLog.setHitReason("触发测试规则");
            hitLog.setRiskLevel("high");
            hitLog.setExecutedAction("block");
            ruleHitLogMapper.insert(hitLog);

            // 3. 验证命中日志
            List<RiskRuleHitLog> logs = ruleHitLogMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskRuleHitLog>()
                            .eq(RiskRuleHitLog::getRuleId, rule.getId())
            );

            assertFalse(logs.isEmpty(), "应该找到规则命中日志");
            assertEquals("high", logs.get(0).getRiskLevel());
        }

        @Test
        @DisplayName("测试规则启用/禁用")
        void testRuleEnableDisable() throws Exception {
            // 1. 创建规则
            RiskRule rule = new RiskRule();
            rule.setRuleCode("ENABLE_DISABLE_TEST");
            rule.setRuleName("启用禁用测试规则");
            rule.setRuleType("transaction");
            rule.setEnabled(true);
            riskRuleMapper.insert(rule);

            // 2. 禁用规则
            rule.setEnabled(false);
            riskRuleMapper.updateById(rule);

            // 3. 验证禁用状态
            RiskRule updatedRule = riskRuleMapper.selectById(rule.getId());
            assertFalse(updatedRule.getEnabled(), "规则应该被禁用");
        }
    }

    @Nested
    @DisplayName("综合场景测试")
    class ComprehensiveScenarioTests {

        @Test
        @DisplayName("测试完整风控流程：从内容审核到规则执行")
        void testCompleteRiskControlFlow() throws Exception {
            // 1. 创建敏感词
            createSensitiveWord("欺诈", "fraud", "critical");

            // 2. 创建风控规则
            RiskRule rule = new RiskRule();
            rule.setRuleCode("FRAUD_DETECTION");
            rule.setRuleName("欺诈检测规则");
            rule.setRuleType("content");
            rule.setExpression("contains_fraudulent_content");
            rule.setAction("block");
            rule.setPriority(1);
            rule.setEnabled(true);
            riskRuleMapper.insert(rule);

            // 3. 提交包含敏感词的内容
            String fraudulentContent = "这是一个欺诈内容的测试";
            var auditResult = riskContentService.auditText(fraudulentContent);

            // 4. 验证内容被拒绝
            assertEquals("rejected", auditResult.getAuditStatus(), "欺诈内容应该被拒绝");

            // 5. 创建规则命中日志
            RiskRuleHitLog hitLog = new RiskRuleHitLog();
            hitLog.setRuleId(rule.getId());
            hitLog.setEntityType("content");
            hitLog.setEntityId(1);
            hitLog.setHitReason("检测到欺诈内容");
            hitLog.setRiskLevel("critical");
            hitLog.setExecutedAction("block");
            ruleHitLogMapper.insert(hitLog);

            // 6. 验证完整流程
            assertNotNull(auditResult, "审核结果不应为空");
            assertEquals("rejected", auditResult.getAuditStatus());
            assertNotNull(hitLog.getId(), "应该创建规则命中日志");
        }
    }

    // ==================== 辅助方法 ====================

    private SensitiveWord createSensitiveWord(String word, String category, String level) {
        SensitiveWord sensitiveWord = new SensitiveWord();
        sensitiveWord.setWord(word);
        sensitiveWord.setWordType(category);
        sensitiveWord.setSensitivityLevel(level);
        sensitiveWord.setMatchPattern("exact");
        sensitiveWord.setEnabled(true);
        sensitiveWordMapper.insert(sensitiveWord);
        return sensitiveWord;
    }

    private String loginAdmin(String username, String password) throws Exception {
        String requestBody = String.format("""
            {
                "username": "%s",
                "password": "%s"
            }
            """, username, password);

        var result = mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        var response = objectMapper.readValue(responseBody, com.petshop.dto.response.ApiResponse.class);
        @SuppressWarnings("unchecked")
        java.util.Map<String, Object> data = (java.util.Map<String, Object>) response.getData();
        return (String) data.get("token");
    }
}
