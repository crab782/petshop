package com.petshop.service.bi;

import com.petshop.service.bi.impl.BiDashboardServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * BI 仪表板服务测试
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 仪表板服务测试")
class BiDashboardServiceTest {

    @Mock
    private BiUserAnalysisService biUserAnalysisService;

    @Mock
    private BiShopAnalysisService biShopAnalysisService;

    @Mock
    private BiProductAnalysisService biProductAnalysisService;

    @InjectMocks
    private BiDashboardServiceImpl biDashboardService;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        // 准备模拟数据
        when(biUserAnalysisService.getUserGrowthAnalysis(anyString(), anyString()))
                .thenReturn(Map.of("totalUsers", 1000, "newUsers", 50));
        
        when(biShopAnalysisService.getSalesRanking(anyString(), anyString(), anyInt()))
                .thenReturn(Map.of("rankings", new Object[]{}));
        
        when(biProductAnalysisService.getHotSellingProducts(anyInt()))
                .thenReturn(Map.of("products", new Object[]{}));
    }

    @Test
    @DisplayName("获取概览数据 - 成功")
    void testGetOverviewData_Success() {
        Map<String, Object> result = biDashboardService.getOverviewData();

        assertNotNull(result);
        assertTrue(result.containsKey("totalUsers"));
        assertTrue(result.containsKey("totalRevenue"));
        assertTrue(result.containsKey("totalOrders"));
    }

    @Test
    @DisplayName("获取趋势数据 - 成功")
    void testGetTrendData_Success() {
        Map<String, Object> result = biDashboardService.getTrendData(
                "2024-01-01",
                "2024-12-31",
                "sales"
        );

        assertNotNull(result);
        assertTrue(result.containsKey("trend"));
    }

    @Test
    @DisplayName("获取趋势数据 - 收入指标")
    void testGetTrendData_Revenue() {
        Map<String, Object> result = biDashboardService.getTrendData(
                "2024-01-01",
                "2024-12-31",
                "revenue"
        );

        assertNotNull(result);
        assertTrue(result.containsKey("trend"));
    }

    @Test
    @DisplayName("获取趋势数据 - 订单指标")
    void testGetTrendData_Orders() {
        Map<String, Object> result = biDashboardService.getTrendData(
                "2024-01-01",
                "2024-12-31",
                "orders"
        );

        assertNotNull(result);
        assertTrue(result.containsKey("trend"));
    }

    @Test
    @DisplayName("获取排名数据 - 商家排名")
    void testGetRankingData_Shop() {
        Map<String, Object> result = biDashboardService.getRankingData("shop", 10);

        assertNotNull(result);
        assertTrue(result.containsKey("rankings"));
        verify(biShopAnalysisService).getSalesRanking(anyString(), anyString(), eq(10));
    }

    @Test
    @DisplayName("获取排名数据 - 商品排名")
    void testGetRankingData_Product() {
        Map<String, Object> result = biDashboardService.getRankingData("product", 10);

        assertNotNull(result);
        assertTrue(result.containsKey("rankings"));
    }

    @Test
    @DisplayName("获取排名数据 - 用户排名")
    void testGetRankingData_User() {
        Map<String, Object> result = biDashboardService.getRankingData("user", 10);

        assertNotNull(result);
        assertTrue(result.containsKey("rankings"));
    }

    @Test
    @DisplayName("获取告警数据 - 成功")
    void testGetAlertData_Success() {
        Map<String, Object> result = biDashboardService.getAlertData(10);

        assertNotNull(result);
        assertTrue(result.containsKey("alerts"));
    }

    @Test
    @DisplayName("获取告警数据 - 限制数量")
    void testGetAlertData_WithLimit() {
        Map<String, Object> result = biDashboardService.getAlertData(5);

        assertNotNull(result);
        assertTrue(result.containsKey("alerts"));
    }

    @Test
    @DisplayName("获取实时数据 - 成功")
    void testGetRealtimeData_Success() {
        Map<String, Object> result = biDashboardService.getRealtimeData();

        assertNotNull(result);
        assertTrue(result.containsKey("realtimeUsers"));
        assertTrue(result.containsKey("realtimeOrders"));
        assertTrue(result.containsKey("realtimeRevenue"));
    }

    @Test
    @DisplayName("获取快捷入口 - 成功")
    void testGetQuickActions_Success() {
        Map<String, Object> result = biDashboardService.getQuickActions();

        assertNotNull(result);
        assertTrue(result.containsKey("actions"));
    }

    @Test
    @DisplayName("获取仪表板配置 - 成功")
    void testGetDashboardConfig_Success() {
        Map<String, Object> result = biDashboardService.getDashboardConfig();

        assertNotNull(result);
        assertTrue(result.containsKey("layout"));
        assertTrue(result.containsKey("components"));
    }

    @Test
    @DisplayName("更新仪表板配置 - 成功")
    void testUpdateDashboardConfig_Success() {
        Map<String, Object> config = Map.of(
                "layout", "grid",
                "refreshInterval", 30
        );

        assertDoesNotThrow(() -> {
            biDashboardService.updateDashboardConfig(config);
        });
    }

    @Test
    @DisplayName("刷新缓存 - 成功")
    void testRefreshCache_Success() {
        assertDoesNotThrow(() -> {
            biDashboardService.refreshCache();
        });
    }

    @Test
    @DisplayName("获取用户增长趋势 - 成功")
    void testGetUserGrowthTrend_Success() {
        Map<String, Object> result = biDashboardService.getUserGrowthTrend(
                "2024-01-01",
                "2024-12-31"
        );

        assertNotNull(result);
        assertTrue(result.containsKey("trend"));
        assertTrue(result.containsKey("totalUsers"));
    }

    @Test
    @DisplayName("获取销售趋势 - 成功")
    void testGetSalesTrend_Success() {
        Map<String, Object> result = biDashboardService.getSalesTrend(
                "2024-01-01",
                "2024-12-31",
                "day"
        );

        assertNotNull(result);
        assertTrue(result.containsKey("trend"));
        assertTrue(result.containsKey("totalSales"));
    }

    @Test
    @DisplayName("获取订单趋势 - 成功")
    void testGetOrderTrend_Success() {
        Map<String, Object> result = biDashboardService.getOrderTrend(
                "2024-01-01",
                "2024-12-31",
                "week"
        );

        assertNotNull(result);
        assertTrue(result.containsKey("trend"));
        assertTrue(result.containsKey("totalOrders"));
    }

    @Test
    @DisplayName("获取分类占比 - 成功")
    void testGetCategoryDistribution_Success() {
        Map<String, Object> result = biDashboardService.getCategoryDistribution("product");

        assertNotNull(result);
        assertTrue(result.containsKey("distribution"));
    }

    @Test
    @DisplayName("获取地区分布 - 成功")
    void testGetRegionDistribution_Success() {
        Map<String, Object> result = biDashboardService.getRegionDistribution();

        assertNotNull(result);
        assertTrue(result.containsKey("distribution"));
    }

    @Test
    @DisplayName("获取时间对比数据 - 成功")
    void testGetTimeComparison_Success() {
        Map<String, Object> result = biDashboardService.getTimeComparison(
                "2024-01-01",
                "2024-01-31",
                "2024-02-01",
                "2024-02-29",
                "sales"
        );

        assertNotNull(result);
        assertTrue(result.containsKey("currentPeriod"));
        assertTrue(result.containsKey("previousPeriod"));
        assertTrue(result.containsKey("growthRate"));
    }
}
