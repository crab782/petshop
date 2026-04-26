package com.petshop.controller.bi;

import com.petshop.service.bi.BiDashboardService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * BI 仪表板控制器集成测试
 */
@WebMvcTest(BiDashboardController.class)
@DisplayName("BI 仪表板控制器集成测试")
class BiDashboardControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private BiDashboardService biDashboardService;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        // 准备通用模拟数据
        when(biDashboardService.getOverviewData())
                .thenReturn(Map.of(
                        "totalUsers", 1000,
                        "totalRevenue", 50000,
                        "totalOrders", 200
                ));
        when(biDashboardService.getTrendData(anyString(), anyString(), anyString()))
                .thenReturn(Map.of("trend", new Object[]{}));
        when(biDashboardService.getRankingData(anyString(), anyInt()))
                .thenReturn(Map.of("rankings", new Object[]{}));
        when(biDashboardService.getAlertData(anyInt()))
                .thenReturn(Map.of("alerts", new Object[]{}));
        when(biDashboardService.getRealtimeData())
                .thenReturn(Map.of(
                        "realtimeUsers", 50,
                        "realtimeOrders", 10,
                        "realtimeRevenue", 5000
                ));
    }

    @Test
    @DisplayName("获取概览数据 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetOverview_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/overview")
                        .param("refresh", "false")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.totalUsers").value(1000))
                .andExpect(jsonPath("$.data.totalRevenue").value(50000))
                .andExpect(jsonPath("$.data.totalOrders").value(200));
    }

    @Test
    @DisplayName("获取概览数据 - 刷新缓存")
    @WithMockUser(roles = "ADMIN")
    void testGetOverview_RefreshCache() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/overview")
                        .param("refresh", "true")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取趋势数据 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetTrend_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/trend")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .param("metricType", "sales")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取趋势数据 - 收入指标")
    @WithMockUser(roles = "ADMIN")
    void testGetTrend_Revenue() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/trend")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .param("metricType", "revenue")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取趋势数据 - 订单指标")
    @WithMockUser(roles = "ADMIN")
    void testGetTrend_Orders() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/trend")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .param("metricType", "orders")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取趋势数据 - 用户指标")
    @WithMockUser(roles = "ADMIN")
    void testGetTrend_Users() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/trend")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .param("metricType", "users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取排名数据 - 商家排名")
    @WithMockUser(roles = "ADMIN")
    void testGetRanking_Shop() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/ranking")
                        .param("rankingType", "shop")
                        .param("limit", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取排名数据 - 商品排名")
    @WithMockUser(roles = "ADMIN")
    void testGetRanking_Product() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/ranking")
                        .param("rankingType", "product")
                        .param("limit", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取排名数据 - 用户排名")
    @WithMockUser(roles = "ADMIN")
    void testGetRanking_User() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/ranking")
                        .param("rankingType", "user")
                        .param("limit", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取告警数据 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetAlert_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/alert")
                        .param("limit", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取告警数据 - 限制数量")
    @WithMockUser(roles = "ADMIN")
    void testGetAlert_WithLimit() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/alert")
                        .param("limit", "5")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取实时数据 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetRealtime_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/realtime")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.realtimeUsers").value(50))
                .andExpect(jsonPath("$.data.realtimeOrders").value(10))
                .andExpect(jsonPath("$.data.realtimeRevenue").value(5000));
    }

    @Test
    @DisplayName("获取快捷入口 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetQuickActions_Success() throws Exception {
        when(biDashboardService.getQuickActions())
                .thenReturn(Map.of("actions", new String[]{"view_reports", "create_analysis"}));

        mockMvc.perform(get("/api/admin/bi/dashboard/quick-actions")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取仪表板配置 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetDashboardConfig_Success() throws Exception {
        when(biDashboardService.getDashboardConfig())
                .thenReturn(Map.of(
                        "layout", "grid",
                        "refreshInterval", 30,
                        "components", new String[]{"overview", "trend", "ranking"}
                ));

        mockMvc.perform(get("/api/admin/bi/dashboard/config")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取用户增长趋势 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetUserGrowthTrend_Success() throws Exception {
        when(biDashboardService.getUserGrowthTrend(anyString(), anyString()))
                .thenReturn(Map.of("trend", new Object[]{}));

        mockMvc.perform(get("/api/admin/bi/dashboard/user-growth")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取销售趋势 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetSalesTrend_Success() throws Exception {
        when(biDashboardService.getSalesTrend(anyString(), anyString(), anyString()))
                .thenReturn(Map.of("trend", new Object[]{}));

        mockMvc.perform(get("/api/admin/bi/dashboard/sales-trend")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .param("period", "day")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取订单趋势 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetOrderTrend_Success() throws Exception {
        when(biDashboardService.getOrderTrend(anyString(), anyString(), anyString()))
                .thenReturn(Map.of("trend", new Object[]{}));

        mockMvc.perform(get("/api/admin/bi/dashboard/order-trend")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .param("period", "week")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取分类占比 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetCategoryDistribution_Success() throws Exception {
        when(biDashboardService.getCategoryDistribution(anyString()))
                .thenReturn(Map.of("distribution", new Object[]{}));

        mockMvc.perform(get("/api/admin/bi/dashboard/category-distribution")
                        .param("type", "product")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取地区分布 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionDistribution_Success() throws Exception {
        when(biDashboardService.getRegionDistribution())
                .thenReturn(Map.of("distribution", new Object[]{}));

        mockMvc.perform(get("/api/admin/bi/dashboard/region-distribution")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取时间对比数据 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetTimeComparison_Success() throws Exception {
        when(biDashboardService.getTimeComparison(anyString(), anyString(), anyString(), anyString(), anyString()))
                .thenReturn(Map.of("currentPeriod", 100, "previousPeriod", 80, "growthRate", 0.25));

        mockMvc.perform(get("/api/admin/bi/dashboard/time-comparison")
                        .param("startDate1", "2024-01-01")
                        .param("endDate1", "2024-01-31")
                        .param("startDate2", "2024-02-01")
                        .param("endDate2", "2024-02-29")
                        .param("metricType", "sales")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.growthRate").value(0.25));
    }

    @Test
    @DisplayName("参数验证 - 缺少必需参数")
    @WithMockUser(roles = "ADMIN")
    void testGetTrend_MissingParameters() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/trend")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("参数验证 - 日期格式错误")
    @WithMockUser(roles = "ADMIN")
    void testGetTrend_InvalidDateFormat() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/trend")
                        .param("startDate", "invalid")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("参数验证 - 限制数量为负数")
    @WithMockUser(roles = "ADMIN")
    void testGetRanking_NegativeLimit() throws Exception {
        mockMvc.perform(get("/api/admin/bi/dashboard/ranking")
                        .param("rankingType", "shop")
                        .param("limit", "-1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }
}
