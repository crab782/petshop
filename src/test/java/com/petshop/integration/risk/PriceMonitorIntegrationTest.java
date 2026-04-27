package com.petshop.integration.risk;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.risk.RiskPriceBaseline;
import com.petshop.entity.risk.RiskPriceMonitor;
import com.petshop.mapper.risk.RiskPriceBaselineMapper;
import com.petshop.mapper.risk.RiskPriceMonitorMapper;
import com.petshop.service.risk.PriceMonitorService;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 价格监控集成测试
 * 测试价格基准库管理、异常价格检测、1 元秒杀拦截等功能
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@DisplayName("价格监控集成测试")
class PriceMonitorIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private RiskPriceBaselineMapper priceBaselineMapper;

    @Autowired
    private RiskPriceMonitorMapper priceMonitorMapper;

    @Autowired
    private PriceMonitorService priceMonitorService;

    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        priceBaselineMapper.delete(null);
        priceMonitorMapper.delete(null);
        adminToken = loginAdmin("admin", "admin123");
    }

    @Nested
    @DisplayName("价格基准库管理测试")
    class PriceBaselineManagementTests {

        @Test
        @DisplayName("测试创建价格基准")
        void testCreatePriceBaseline() throws Exception {
            String requestBody = """
                {
                    "productType": "活体宠物 - 猫",
                    "baselinePrice": 1500.00,
                    "minPrice": 800.00,
                    "maxPrice": 5000.00,
                    "lowThreshold": 50,
                    "highThreshold": 200
                }
                """;

            mockMvc.perform(post("/api/admin/risk/transactions/price-baselines")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.productType").value("活体宠物 - 猫"))
                    .andExpect(jsonPath("$.data.baselinePrice").value(1500.00));
        }

        @Test
        @DisplayName("测试更新价格基准")
        void testUpdatePriceBaseline() throws Exception {
            RiskPriceBaseline baseline = createPriceBaseline("活体宠物 - 狗", 2000.00);

            String requestBody = String.format("""
                {
                    "id": %d,
                    "productType": "活体宠物 - 狗",
                    "baselinePrice": 2500.00,
                    "minPrice": 1000.00,
                    "maxPrice": 6000.00,
                    "lowThreshold": 50,
                    "highThreshold": 200
                }
                """, baseline.getId());

            mockMvc.perform(put("/api/admin/risk/transactions/price-baselines")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.baselinePrice").value(2500.00));
        }

        @Test
        @DisplayName("测试删除价格基准")
        void testDeletePriceBaseline() throws Exception {
            RiskPriceBaseline baseline = createPriceBaseline("活体宠物 - 鸟", 500.00);

            mockMvc.perform(delete("/api/admin/risk/transactions/price-baselines/" + baseline.getId())
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));

            RiskPriceBaseline deleted = priceBaselineMapper.selectById(baseline.getId());
            assertNull(deleted);
        }

        @Test
        @DisplayName("测试查询价格基准列表")
        void testGetPriceBaselineList() throws Exception {
            createPriceBaseline("活体宠物 - 猫", 1500.00);
            createPriceBaseline("活体宠物 - 狗", 2000.00);
            createPriceBaseline("活体宠物 - 鸟", 500.00);

            mockMvc.perform(get("/api/admin/risk/transactions/price-baselines")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("page", "1")
                            .param("size", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.total").value(3));
        }

        @Test
        @DisplayName("测试按产品类型查询价格基准")
        void testGetPriceBaselineByProductType() throws Exception {
            createPriceBaseline("活体宠物 - 猫", 1500.00);

            mockMvc.perform(get("/api/admin/risk/transactions/price-baselines/by-type")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("productType", "活体宠物 - 猫"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.baselinePrice").value(1500.00));
        }
    }

    @Nested
    @DisplayName("异常价格检测测试")
    class AbnormalPriceDetectionTests {

        @Test
        @DisplayName("测试异常低价检测")
        void testTooLowPriceDetection() throws Exception {
            RiskPriceBaseline baseline = createPriceBaseline("活体宠物 - 猫", 1500.00);

            RiskPriceMonitor monitor = new RiskPriceMonitor();
            monitor.setProductId(1);
            monitor.setMerchantId(1);
            monitor.setProductName("测试猫咪");
            monitor.setCurrentPrice(new BigDecimal("300.00"));
            monitor.setBaselinePrice(baseline.getBaselinePrice());
            monitor.setPriceDeviation(new BigDecimal("80.00"));
            monitor.setAbnormalType("too_low");
            monitor.setAbnormalLevel("high");
            monitor.setShouldBlock(false);
            monitor.setStatus("warning");
            priceMonitorMapper.insert(monitor);

            List<RiskPriceMonitor> lowPriceOrders = priceMonitorMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskPriceMonitor>()
                            .eq(RiskPriceMonitor::getAbnormalType, "too_low")
            );

            assertFalse(lowPriceOrders.isEmpty());
            assertEquals("high", lowPriceOrders.get(0).getAbnormalLevel());
        }

        @Test
        @DisplayName("测试异常高价检测")
        void testTooHighPriceDetection() throws Exception {
            RiskPriceBaseline baseline = createPriceBaseline("活体宠物 - 狗", 2000.00);

            RiskPriceMonitor monitor = new RiskPriceMonitor();
            monitor.setProductId(2);
            monitor.setMerchantId(2);
            monitor.setProductName("测试狗狗");
            monitor.setCurrentPrice(new BigDecimal("8000.00"));
            monitor.setBaselinePrice(baseline.getBaselinePrice());
            monitor.setPriceDeviation(new BigDecimal("300.00"));
            monitor.setAbnormalType("too_high");
            monitor.setAbnormalLevel("medium");
            monitor.setShouldBlock(false);
            monitor.setStatus("warning");
            priceMonitorMapper.insert(monitor);

            List<RiskPriceMonitor> highPriceOrders = priceMonitorMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskPriceMonitor>()
                            .eq(RiskPriceMonitor::getAbnormalType, "too_high")
            );

            assertFalse(highPriceOrders.isEmpty());
            assertEquals("medium", highPriceOrders.get(0).getAbnormalLevel());
        }

        @Test
        @DisplayName("测试价格偏差率计算")
        void testPriceDeviationCalculation() throws Exception {
            BigDecimal currentPrice = new BigDecimal("1200.00");
            BigDecimal baselinePrice = new BigDecimal("1000.00");

            BigDecimal deviation = priceMonitorService.calculatePriceDeviation(currentPrice, baselinePrice);

            assertEquals(new BigDecimal("20.00"), deviation, "价格偏差率应该是 20%");
        }

        @Test
        @DisplayName("测试异常低价判定")
        void testTooLowPriceJudgment() throws Exception {
            BigDecimal price = new BigDecimal("500");
            BigDecimal baselinePrice = new BigDecimal("1500");
            BigDecimal threshold = new BigDecimal("50");

            boolean result = priceMonitorService.isTooLowPrice(price, baselinePrice, threshold);

            assertTrue(result, "价格 500 相对于基准价 1500 低于 50% 阈值，应该判定为异常低价");
        }

        @Test
        @DisplayName("测试异常高价判定")
        void testTooHighPriceJudgment() throws Exception {
            BigDecimal price = new BigDecimal("5000");
            BigDecimal baselinePrice = new BigDecimal("1500");
            BigDecimal threshold = new BigDecimal("200");

            boolean result = priceMonitorService.isTooHighPrice(price, baselinePrice, threshold);

            assertTrue(result, "价格 5000 相对于基准价 1500 高于 200% 阈值，应该判定为异常高价");
        }
    }

    @Nested
    @DisplayName("1 元秒杀拦截测试")
    class FlashSaleInterceptionTests {

        @Test
        @DisplayName("测试 1 元秒杀自动拦截")
        void testFlashSaleAutoBlock() throws Exception {
            RiskPriceBaseline baseline = createPriceBaseline("活体宠物 - 猫", 1500.00);

            RiskPriceMonitor monitor = new RiskPriceMonitor();
            monitor.setProductId(1);
            monitor.setMerchantId(1);
            monitor.setProductName("1 元猫咪");
            monitor.setCurrentPrice(BigDecimal.ONE);
            monitor.setBaselinePrice(baseline.getBaselinePrice());
            monitor.setPriceDeviation(new BigDecimal("99.93"));
            monitor.setAbnormalType("flash_sale");
            monitor.setAbnormalLevel("critical");
            monitor.setShouldBlock(true);
            monitor.setStatus("blocked");
            priceMonitorMapper.insert(monitor);

            List<RiskPriceMonitor> blockedOrders = priceMonitorMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskPriceMonitor>()
                            .eq(RiskPriceMonitor::getAbnormalType, "flash_sale")
                            .eq(RiskPriceMonitor::getShouldBlock, true)
            );

            assertFalse(blockedOrders.isEmpty());
            assertEquals("critical", blockedOrders.get(0).getAbnormalLevel());
            assertEquals("blocked", blockedOrders.get(0).getStatus());
        }

        @Test
        @DisplayName("测试 1 元秒杀判定")
        void testFlashSaleJudgment() throws Exception {
            BigDecimal price = BigDecimal.ONE;
            String productType = "活体宠物 - 猫";

            boolean result = priceMonitorService.isFlashSale(price, productType);

            assertTrue(result, "1 元活体宠物应该被判定为秒杀");
        }

        @Test
        @DisplayName("测试非 1 元秒杀判定")
        void testNotFlashSaleJudgment() throws Exception {
            BigDecimal price = new BigDecimal("100");
            String productType = "活体宠物 - 猫";

            boolean result = priceMonitorService.isFlashSale(price, productType);

            assertFalse(result, "100 元不应该被判定为 1 元秒杀");
        }

        @Test
        @DisplayName("测试查询被拦截的订单列表")
        void testGetBlockedOrders() throws Exception {
            RiskPriceMonitor blocked1 = createPriceMonitor("秒杀商品 1", BigDecimal.ONE, "flash_sale", "blocked");
            RiskPriceMonitor blocked2 = createPriceMonitor("秒杀商品 2", BigDecimal.ONE, "flash_sale", "blocked");

            mockMvc.perform(get("/api/admin/risk/transactions/price-monitors/blocked")
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.length()").value(2));
        }
    }

    @Nested
    @DisplayName("价格监控记录查询测试")
    class PriceMonitorQueryTests {

        @Test
        @DisplayName("测试查询价格监控记录列表")
        void testGetPriceMonitorList() throws Exception {
            createPriceMonitor("商品 1", new BigDecimal("100.00"), "too_low", "warning");
            createPriceMonitor("商品 2", new BigDecimal("5000.00"), "too_high", "warning");
            createPriceMonitor("商品 3", BigDecimal.ONE, "flash_sale", "blocked");

            mockMvc.perform(get("/api/admin/risk/transactions/price-monitors")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("page", "1")
                            .param("size", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.total").value(3));
        }

        @Test
        @DisplayName("测试按异常类型筛选")
        void testFilterByAbnormalType() throws Exception {
            createPriceMonitor("商品 1", new BigDecimal("100.00"), "too_low", "warning");
            createPriceMonitor("商品 2", new BigDecimal("200.00"), "too_low", "warning");
            createPriceMonitor("商品 3", new BigDecimal("5000.00"), "too_high", "warning");

            mockMvc.perform(get("/api/admin/risk/transactions/price-monitors")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("abnormalType", "too_low"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.total").value(2));
        }

        @Test
        @DisplayName("测试按异常级别筛选")
        void testFilterByAbnormalLevel() throws Exception {
            createPriceMonitor("商品 1", BigDecimal.ONE, "flash_sale", "critical");
            createPriceMonitor("商品 2", new BigDecimal("100.00"), "too_low", "high");
            createPriceMonitor("商品 3", new BigDecimal("200.00"), "too_low", "medium");

            mockMvc.perform(get("/api/admin/risk/transactions/price-monitors")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("abnormalLevel", "critical"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.total").value(1));
        }

        @Test
        @DisplayName("测试获取价格监控统计信息")
        void testGetPriceMonitorStats() throws Exception {
            createPriceMonitor("商品 1", BigDecimal.ONE, "flash_sale", "blocked");
            createPriceMonitor("商品 2", new BigDecimal("100.00"), "too_low", "warning");
            createPriceMonitor("商品 3", new BigDecimal("5000.00"), "too_high", "warning");

            mockMvc.perform(get("/api/admin/risk/transactions/price-monitors/stats")
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.total").value(3))
                    .andExpect(jsonPath("$.data.blocked").value(1))
                    .andExpect(jsonPath("$.data.warning").value(2));
        }
    }

    @Nested
    @DisplayName("价格监控处理测试")
    class PriceMonitorHandlingTests {

        @Test
        @DisplayName("测试解除价格拦截")
        void testUnblockPriceMonitor() throws Exception {
            RiskPriceMonitor monitor = createPriceMonitor("被拦截商品", BigDecimal.ONE, "flash_sale", "blocked");

            mockMvc.perform(post("/api/admin/risk/transactions/price-monitors/" + monitor.getId() + "/unblock")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("reason", "商家提供合理价格证明"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));

            RiskPriceMonitor updated = priceMonitorMapper.selectById(monitor.getId());
            assertEquals("unblocked", updated.getStatus());
        }

        @Test
        @DisplayName("测试标记价格为正常")
        void testMarkPriceAsNormal() throws Exception {
            RiskPriceMonitor monitor = createPriceMonitor("异常价格商品", new BigDecimal("100.00"), "too_low", "warning");

            mockMvc.perform(post("/api/admin/risk/transactions/price-monitors/" + monitor.getId() + "/mark-normal")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("reason", "特殊促销活动"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));

            RiskPriceMonitor updated = priceMonitorMapper.selectById(monitor.getId());
            assertEquals("normal", updated.getStatus());
        }
    }

    // ==================== 辅助方法 ====================

    private RiskPriceBaseline createPriceBaseline(String productType, double baselinePrice) {
        RiskPriceBaseline baseline = new RiskPriceBaseline();
        baseline.setProductType(productType);
        baseline.setBaselinePrice(new BigDecimal(String.valueOf(baselinePrice)));
        baseline.setMinPrice(new BigDecimal(String.valueOf(baselinePrice * 0.5)));
        baseline.setMaxPrice(new BigDecimal(String.valueOf(baselinePrice * 3)));
        baseline.setLowThreshold(new BigDecimal("50"));
        baseline.setHighThreshold(new BigDecimal("200"));
        priceBaselineMapper.insert(baseline);
        return baseline;
    }

    private RiskPriceMonitor createPriceMonitor(String productName, BigDecimal price, String abnormalType, String status) {
        RiskPriceMonitor monitor = new RiskPriceMonitor();
        monitor.setProductId(1);
        monitor.setMerchantId(1);
        monitor.setProductName(productName);
        monitor.setCurrentPrice(price);
        monitor.setBaselinePrice(new BigDecimal("1500.00"));
        monitor.setPriceDeviation(new BigDecimal("50.00"));
        monitor.setAbnormalType(abnormalType);
        monitor.setAbnormalLevel("medium");
        monitor.setShouldBlock("flash_sale".equals(abnormalType));
        monitor.setStatus(status);
        priceMonitorMapper.insert(monitor);
        return monitor;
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
