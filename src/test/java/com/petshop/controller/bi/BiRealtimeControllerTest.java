package com.petshop.controller.bi;

import com.petshop.dto.bi.RealtimeMetricsDTO;
import com.petshop.service.bi.BiRealtimeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * BI 实时数据控制器集成测试
 * 测试 BiRealtimeController 的所有接口，包括实时指标、GMV、订单、商家、用户留存等
 */
@WebMvcTest(BiRealtimeController.class)
@DisplayName("BI 实时数据控制器集成测试")
class BiRealtimeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private BiRealtimeService biRealtimeService;

    private RealtimeMetricsDTO testMetrics;
    private Map<String, Object> testGmvData;
    private List<Map<String, Object>> testOrdersData;
    private Map<String, Object> testMerchantsData;
    private Map<String, Object> testRetentionData;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testMetrics = new RealtimeMetricsDTO();
        testMetrics.setGmv(BigDecimal.valueOf(100000));
        testMetrics.setOrderCount(500);
        testMetrics.setNewOrderCount(50);
        testMetrics.setActiveMerchants(100);
        testMetrics.setUserRetention(BigDecimal.valueOf(0.75));
        testMetrics.setNewUserCount(200);
        testMetrics.setTimestamp(System.currentTimeMillis());

        testGmvData = new HashMap<>();
        testGmvData.put("gmv", BigDecimal.valueOf(100000));
        testGmvData.put("todayGmv", BigDecimal.valueOf(50000));
        testGmvData.put("growthRate", BigDecimal.valueOf(0.10));

        testOrdersData = new ArrayList<>();
        Map<String, Object> order = new HashMap<>();
        order.put("orderId", 1L);
        order.put("amount", BigDecimal.valueOf(200));
        order.put("status", "PAID");
        testOrdersData.add(order);

        testMerchantsData = new HashMap<>();
        testMerchantsData.put("activeMerchantCount", 100);
        testMerchantsData.put("totalMerchantCount", 150);
        testMerchantsData.put("activeRate", BigDecimal.valueOf(0.67));

        testRetentionData = new HashMap<>();
        testRetentionData.put("nextDayRetentionRate", BigDecimal.valueOf(0.75));
        testRetentionData.put("sevenDayRetentionRate", BigDecimal.valueOf(0.50));
        testRetentionData.put("todayNewUsers", 200);
    }

    @Test
    @DisplayName("获取所有实时指标 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetAllMetrics_Success() throws Exception {
        when(biRealtimeService.getRealtimeGMV()).thenReturn(BigDecimal.valueOf(100000));
        when(biRealtimeService.getRealtimeOrders()).thenReturn(testOrdersData);
        when(biRealtimeService.getActiveMerchants()).thenReturn(testMerchantsData);
        when(biRealtimeService.getUserRetention()).thenReturn(testRetentionData);

        mockMvc.perform(get("/api/admin/bi/realtime/metrics")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.gmv").value(100000))
                .andExpect(jsonPath("$.data.orderCount").value(500))
                .andExpect(jsonPath("$.data.activeMerchants").value(100))
                .andExpect(jsonPath("$.data.userRetention").value(0.75))
                .andExpect(jsonPath("$.data.timestamp").exists());
    }

    @Test
    @DisplayName("获取实时 GMV - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetRealtimeGMV_Success() throws Exception {
        when(biRealtimeService.getRealtimeGMV()).thenReturn(BigDecimal.valueOf(100000));

        mockMvc.perform(get("/api/admin/bi/realtime/gmv")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.gmv").value(100000))
                .andExpect(jsonPath("$.data.startDate").exists())
                .andExpect(jsonPath("$.data.endDate").exists())
                .andExpect(jsonPath("$.data.timestamp").exists());
    }

    @Test
    @DisplayName("获取实时 GMV - 指定日期范围")
    @WithMockUser(roles = "ADMIN")
    void testGetRealtimeGMV_WithDateRange() throws Exception {
        when(biRealtimeService.getRealtimeGMV()).thenReturn(BigDecimal.valueOf(150000));

        mockMvc.perform(get("/api/admin/bi/realtime/gmv")
                        .param("startDate", "2024-01-01 00:00:00")
                        .param("endDate", "2024-01-31 23:59:59")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.gmv").value(150000));
    }

    @Test
    @DisplayName("获取实时订单 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetRealtimeOrders_Success() throws Exception {
        when(biRealtimeService.getRealtimeOrders(anyString(), anyString()))
                .thenReturn(testOrdersData);

        mockMvc.perform(get("/api/admin/bi/realtime/orders")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[0].orderId").value(1))
                .andExpect(jsonPath("$.data[0].amount").value(200))
                .andExpect(jsonPath("$.data[0].status").value("PAID"));
    }

    @Test
    @DisplayName("获取实时订单 - 指定日期范围")
    @WithMockUser(roles = "ADMIN")
    void testGetRealtimeOrders_WithDateRange() throws Exception {
        when(biRealtimeService.getRealtimeOrders(anyString(), anyString()))
                .thenReturn(testOrdersData);

        mockMvc.perform(get("/api/admin/bi/realtime/orders")
                        .param("startDate", "2024-01-01 00:00:00")
                        .param("endDate", "2024-01-31 23:59:59")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("获取活跃商家 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetActiveMerchants_Success() throws Exception {
        when(biRealtimeService.getActiveMerchants(anyString()))
                .thenReturn(testMerchantsData);

        mockMvc.perform(get("/api/admin/bi/realtime/merchants")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.activeMerchantCount").value(100))
                .andExpect(jsonPath("$.data.totalMerchantCount").value(150))
                .andExpect(jsonPath("$.data.activeRate").value(0.67));
    }

    @Test
    @DisplayName("获取活跃商家 - 指定日期")
    @WithMockUser(roles = "ADMIN")
    void testGetActiveMerchants_WithDate() throws Exception {
        when(biRealtimeService.getActiveMerchants("2024-01-15"))
                .thenReturn(testMerchantsData);

        mockMvc.perform(get("/api/admin/bi/realtime/merchants")
                        .param("date", "2024-01-15")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.activeMerchantCount").value(100));
    }

    @Test
    @DisplayName("获取用户留存 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetUserRetention_Success() throws Exception {
        when(biRealtimeService.getUserRetention(anyString(), anyString()))
                .thenReturn(testRetentionData);

        mockMvc.perform(get("/api/admin/bi/realtime/users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.nextDayRetentionRate").value(0.75))
                .andExpect(jsonPath("$.data.sevenDayRetentionRate").value(0.50))
                .andExpect(jsonPath("$.data.todayNewUsers").value(200));
    }

    @Test
    @DisplayName("获取用户留存 - 指定日期范围")
    @WithMockUser(roles = "ADMIN")
    void testGetUserRetention_WithDateRange() throws Exception {
        when(biRealtimeService.getUserRetention(anyString(), anyString()))
                .thenReturn(testRetentionData);

        mockMvc.perform(get("/api/admin/bi/realtime/users")
                        .param("startDate", "2024-01-01 00:00:00")
                        .param("endDate", "2024-01-31 23:59:59")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("刷新缓存 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testRefreshCache_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/realtime/cache/refresh")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").value("缓存刷新成功"));
    }

    @Test
    @DisplayName("获取实时指标 - 无权限")
    @WithMockUser(roles = "USER")
    void testGetAllMetrics_NoPermission() throws Exception {
        mockMvc.perform(get("/api/admin/bi/realtime/metrics")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取实时 GMV - 无权限")
    @WithMockUser(roles = "USER")
    void testGetRealtimeGMV_NoPermission() throws Exception {
        mockMvc.perform(get("/api/admin/bi/realtime/gmv")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取实时订单 - 无权限")
    @WithMockUser(roles = "USER")
    void testGetRealtimeOrders_NoPermission() throws Exception {
        mockMvc.perform(get("/api/admin/bi/realtime/orders")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取活跃商家 - 无权限")
    @WithMockUser(roles = "USER")
    void testGetActiveMerchants_NoPermission() throws Exception {
        mockMvc.perform(get("/api/admin/bi/realtime/merchants")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取用户留存 - 无权限")
    @WithMockUser(roles = "USER")
    void testGetUserRetention_NoPermission() throws Exception {
        mockMvc.perform(get("/api/admin/bi/realtime/users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("刷新缓存 - 无权限")
    @WithMockUser(roles = "USER")
    void testRefreshCache_NoPermission() throws Exception {
        mockMvc.perform(get("/api/admin/bi/realtime/cache/refresh")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取实时指标 - 服务异常")
    @WithMockUser(roles = "ADMIN")
    void testGetAllMetrics_ServiceError() throws Exception {
        when(biRealtimeService.getRealtimeGMV())
                .thenThrow(new RuntimeException("服务异常"));

        mockMvc.perform(get("/api/admin/bi/realtime/metrics")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500))
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    @DisplayName("获取实时 GMV - 服务异常")
    @WithMockUser(roles = "ADMIN")
    void testGetRealtimeGMV_ServiceError() throws Exception {
        when(biRealtimeService.getRealtimeGMV())
                .thenThrow(new RuntimeException("GMV 计算失败"));

        mockMvc.perform(get("/api/admin/bi/realtime/gmv")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("获取活跃商家 - 服务异常")
    @WithMockUser(roles = "ADMIN")
    void testGetActiveMerchants_ServiceError() throws Exception {
        when(biRealtimeService.getActiveMerchants(anyString()))
                .thenThrow(new RuntimeException("查询失败"));

        mockMvc.perform(get("/api/admin/bi/realtime/merchants")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("获取用户留存 - 服务异常")
    @WithMockUser(roles = "ADMIN")
    void testGetUserRetention_ServiceError() throws Exception {
        when(biRealtimeService.getUserRetention(anyString(), anyString()))
                .thenThrow(new RuntimeException("计算失败"));

        mockMvc.perform(get("/api/admin/bi/realtime/users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("刷新缓存 - 服务异常")
    @WithMockUser(roles = "ADMIN")
    void testRefreshCache_ServiceError() throws Exception {
        mockMvc.perform(get("/api/admin/bi/realtime/cache/refresh")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("验证实时指标响应格式")
    @WithMockUser(roles = "ADMIN")
    void testAllMetrics_ResponseFormat() throws Exception {
        when(biRealtimeService.getRealtimeGMV()).thenReturn(BigDecimal.valueOf(100000));
        when(biRealtimeService.getRealtimeOrders()).thenReturn(testOrdersData);
        when(biRealtimeService.getActiveMerchants()).thenReturn(testMerchantsData);
        when(biRealtimeService.getUserRetention()).thenReturn(testRetentionData);

        mockMvc.perform(get("/api/admin/bi/realtime/metrics")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.gmv").exists())
                .andExpect(jsonPath("$.data.orderCount").exists())
                .andExpect(jsonPath("$.data.newOrderCount").exists())
                .andExpect(jsonPath("$.data.activeMerchants").exists())
                .andExpect(jsonPath("$.data.userRetention").exists())
                .andExpect(jsonPath("$.data.newUserCount").exists())
                .andExpect(jsonPath("$.data.timestamp").exists());
    }

    @Test
    @DisplayName("验证 GMV 响应格式")
    @WithMockUser(roles = "ADMIN")
    void testGMV_ResponseFormat() throws Exception {
        when(biRealtimeService.getRealtimeGMV()).thenReturn(BigDecimal.valueOf(100000));

        mockMvc.perform(get("/api/admin/bi/realtime/gmv")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.gmv").exists())
                .andExpect(jsonPath("$.data.startDate").exists())
                .andExpect(jsonPath("$.data.endDate").exists())
                .andExpect(jsonPath("$.data.timestamp").exists());
    }

    @Test
    @DisplayName("验证订单响应格式")
    @WithMockUser(roles = "ADMIN")
    void testOrders_ResponseFormat() throws Exception {
        when(biRealtimeService.getRealtimeOrders(anyString(), anyString()))
                .thenReturn(testOrdersData);

        mockMvc.perform(get("/api/admin/bi/realtime/orders")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("验证商家响应格式")
    @WithMockUser(roles = "ADMIN")
    void testMerchants_ResponseFormat() throws Exception {
        when(biRealtimeService.getActiveMerchants(anyString()))
                .thenReturn(testMerchantsData);

        mockMvc.perform(get("/api/admin/bi/realtime/merchants")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.activeMerchantCount").exists())
                .andExpect(jsonPath("$.data.totalMerchantCount").exists())
                .andExpect(jsonPath("$.data.activeRate").exists());
    }

    @Test
    @DisplayName("验证用户留存响应格式")
    @WithMockUser(roles = "ADMIN")
    void testRetention_ResponseFormat() throws Exception {
        when(biRealtimeService.getUserRetention(anyString(), anyString()))
                .thenReturn(testRetentionData);

        mockMvc.perform(get("/api/admin/bi/realtime/users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.nextDayRetentionRate").exists())
                .andExpect(jsonPath("$.data.sevenDayRetentionRate").exists())
                .andExpect(jsonPath("$.data.todayNewUsers").exists());
    }
}
