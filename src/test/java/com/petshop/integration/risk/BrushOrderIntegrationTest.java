package com.petshop.integration.risk;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.User;
import com.petshop.entity.risk.RiskBrushOrderDetection;
import com.petshop.entity.risk.RiskBrushUser;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.risk.BrushOrderDetectionMapper;
import com.petshop.mapper.risk.RiskBrushUserMapper;
import com.petshop.service.risk.BrushOrderDetectionService;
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
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 刷单识别集成测试
 * 测试 IP 聚集检测、设备聚集检测、下单频率检测、风险评分计算等功能
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@DisplayName("刷单识别集成测试")
class BrushOrderIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private BrushOrderDetectionMapper brushOrderDetectionMapper;

    @Autowired
    private RiskBrushUserMapper riskBrushUserMapper;

    @Autowired
    private BrushOrderDetectionService brushOrderDetectionService;

    private User testUser;
    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        testUser = new User();
        testUser.setUsername("brushOrderTestUser");
        testUser.setPhone("13800138002");
        testUser.setEmail("brushorder@example.com");
        testUser.setPassword(passwordEncoder.encode("password123"));
        testUser.setStatus("active");
        userMapper.insert(testUser);

        brushOrderDetectionMapper.delete(null);
        riskBrushUserMapper.delete(null);

        adminToken = loginAdmin("admin", "admin123");
    }

    @Nested
    @DisplayName("IP 聚集检测测试")
    class IpAggregationTests {

        @Test
        @DisplayName("测试同一 IP 多账号下单检测")
        void testIpAggregationDetection() throws Exception {
            String testIpAddress = "192.168.1.100";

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

            mockMvc.perform(get("/api/risk/brush-order/ip/" + testIpAddress + "/detections")
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.length()").value(5));
        }

        @Test
        @DisplayName("测试 IP 风险检测 API")
        void testIpRiskDetectionApi() throws Exception {
            String ipAddress = "192.168.1.200";

            mockMvc.perform(post("/api/risk/brush-order/detect/ip")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("ipAddress", ipAddress)
                            .param("userId", String.valueOf(testUser.getId()))
                            .param("orderId", "ORDER-TEST-001"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.ipAddress").value(ipAddress));
        }
    }

    @Nested
    @DisplayName("设备聚集检测测试")
    class DeviceAggregationTests {

        @Test
        @DisplayName("测试同一设备多账号下单检测")
        void testDeviceAggregationDetection() throws Exception {
            String testDeviceId = "TEST-DEVICE-ID-123";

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

            List<RiskBrushOrderDetection> detections = brushOrderDetectionMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskBrushOrderDetection>()
                            .eq(RiskBrushOrderDetection::getDeviceId, testDeviceId)
            );

            assertEquals(3, detections.size(), "应该检测到 3 个来自同一设备的订单");
        }

        @Test
        @DisplayName("测试设备风险检测 API")
        void testDeviceRiskDetectionApi() throws Exception {
            String deviceId = "DEVICE-TEST-456";

            mockMvc.perform(post("/api/risk/brush-order/detect/device")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("deviceId", deviceId)
                            .param("userId", String.valueOf(testUser.getId()))
                            .param("orderId", "ORDER-TEST-002"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.deviceId").value(deviceId));
        }
    }

    @Nested
    @DisplayName("下单频率检测测试")
    class OrderFrequencyTests {

        @Test
        @DisplayName("测试短时间高频下单检测")
        void testHighFrequencyDetection() throws Exception {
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

            List<RiskBrushOrderDetection> detections = brushOrderDetectionMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<RiskBrushOrderDetection>()
                            .eq(RiskBrushOrderDetection::getUserId, testUser.getId())
                            .eq(RiskBrushOrderDetection::getDetectionType, "frequency")
            );

            assertEquals(10, detections.size(), "应该检测到 10 个高频订单");
        }

        @Test
        @DisplayName("测试下单频率检测 API")
        void testFrequencyDetectionApi() throws Exception {
            mockMvc.perform(post("/api/risk/brush-order/detect/frequency")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("userId", String.valueOf(testUser.getId()))
                            .param("orderId", "ORDER-FREQ-TEST")
                            .param("timeWindow", "3600"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
        }
    }

    @Nested
    @DisplayName("风险评分计算测试")
    class RiskScoreCalculationTests {

        @Test
        @DisplayName("测试用户风险评分计算")
        void testUserRiskScoreCalculation() throws Exception {
            RiskBrushUser brushUser = new RiskBrushUser();
            brushUser.setUserId(testUser.getId());
            brushUser.setRiskLevel("high");
            brushUser.setRiskScore(new BigDecimal("85"));
            brushUser.setEvidence("短时间内大量下单");
            riskBrushUserMapper.insert(brushUser);

            BigDecimal riskScore = brushOrderDetectionService.calculateRiskScore(testUser.getId());
            String riskLevel = brushOrderDetectionService.assessRiskLevel(riskScore);

            assertNotNull(riskScore);
            assertNotNull(riskLevel);
            assertTrue(riskScore.compareTo(BigDecimal.ZERO) > 0);
        }

        @Test
        @DisplayName("测试风险评分 API")
        void testRiskScoreApi() throws Exception {
            mockMvc.perform(get("/api/risk/brush-order/user/" + testUser.getId() + "/risk-score")
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.userId").value(testUser.getId()))
                    .andExpect(jsonPath("$.data.riskScore").exists())
                    .andExpect(jsonPath("$.data.riskLevel").exists());
        }

        @Test
        @DisplayName("测试风险等级评估")
        void testRiskLevelAssessment() throws Exception {
            assertEquals("low", brushOrderDetectionService.assessRiskLevel(new BigDecimal("30")));
            assertEquals("medium", brushOrderDetectionService.assessRiskLevel(new BigDecimal("50")));
            assertEquals("high", brushOrderDetectionService.assessRiskLevel(new BigDecimal("70")));
            assertEquals("critical", brushOrderDetectionService.assessRiskLevel(new BigDecimal("90")));
        }
    }

    @Nested
    @DisplayName("刷单检测记录查询测试")
    class DetectionQueryTests {

        @Test
        @DisplayName("测试查询刷单检测记录列表")
        void testGetDetectionList() throws Exception {
            for (int i = 0; i < 5; i++) {
                RiskBrushOrderDetection detection = new RiskBrushOrderDetection();
                detection.setOrderId("ORDER-LIST-" + i);
                detection.setUserId(testUser.getId() + i);
                detection.setIpAddress("192.168.1." + i);
                detection.setDeviceId("device-" + i);
                detection.setDetectionType("ip");
                detection.setConfidenceScore(new BigDecimal("60"));
                brushOrderDetectionMapper.insert(detection);
            }

            mockMvc.perform(get("/api/risk/brush-order/detections")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("page", "1")
                            .param("size", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.total").value(5));
        }

        @Test
        @DisplayName("测试按用户 ID 筛选检测记录")
        void testFilterByUserId() throws Exception {
            for (int i = 0; i < 3; i++) {
                RiskBrushOrderDetection detection = new RiskBrushOrderDetection();
                detection.setOrderId("ORDER-USER-" + i);
                detection.setUserId(testUser.getId());
                detection.setDetectionType("frequency");
                brushOrderDetectionMapper.insert(detection);
            }

            mockMvc.perform(get("/api/risk/brush-order/detections")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("userId", String.valueOf(testUser.getId())))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.total").value(3));
        }
    }

    @Nested
    @DisplayName("刷单用户黑名单测试")
    class BrushUserBlacklistTests {

        @Test
        @DisplayName("测试添加刷单用户到黑名单")
        void testAddBrushUserToBlacklist() throws Exception {
            RiskBrushUser brushUser = new RiskBrushUser();
            brushUser.setUserId(testUser.getId());
            brushUser.setRiskLevel("critical");
            brushUser.setRiskScore(new BigDecimal("95"));
            brushUser.setEvidence("确认刷单行为");
            riskBrushUserMapper.insert(brushUser);

            mockMvc.perform(get("/api/risk/brush-order/users")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("riskLevel", "critical"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.length()").value(1));
        }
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
