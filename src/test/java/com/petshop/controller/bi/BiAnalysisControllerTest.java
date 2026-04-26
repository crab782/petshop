package com.petshop.controller.bi;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.service.bi.*;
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
 * BI 分析控制器集成测试
 */
@WebMvcTest(BiAnalysisController.class)
@DisplayName("BI 分析控制器集成测试")
class BiAnalysisControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private BiUserAnalysisService biUserAnalysisService;

    @MockBean
    private BiShopAnalysisService biShopAnalysisService;

    @MockBean
    private BiProductAnalysisService biProductAnalysisService;

    @MockBean
    private BiMarketingAnalysisService biMarketingAnalysisService;

    @MockBean
    private BiMultiDimensionAnalysisService biMultiDimensionAnalysisService;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        // 准备通用模拟数据
        when(biUserAnalysisService.getUserGrowthAnalysis(anyString(), anyString()))
                .thenReturn(Map.of("totalUsers", 1000, "newUsers", 50));
        when(biShopAnalysisService.getSalesRanking(anyString(), anyString(), anyInt()))
                .thenReturn(Map.of("rankings", new Object[]{}));
    }

    @Test
    @DisplayName("获取用户增长分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetUserGrowthAnalysis_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/analysis/users/growth")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.totalUsers").value(1000));
    }

    @Test
    @DisplayName("获取用户行为分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetUserBehaviorAnalysis_Success() throws Exception {
        when(biUserAnalysisService.getUserBehaviorAnalysis(anyLong(), anyString(), anyString()))
                .thenReturn(Map.of("behaviorData", "test"));

        mockMvc.perform(get("/api/admin/bi/analysis/users/behavior/1")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取商家销售排名 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetShopSalesRanking_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/analysis/shops/sales-ranking")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .param("limit", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取商家服务质量分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetShopServiceQualityAnalysis_Success() throws Exception {
        when(biShopAnalysisService.getServiceQualityAnalysis(anyLong()))
                .thenReturn(Map.of("score", 4.5));

        mockMvc.perform(get("/api/admin/bi/analysis/shops/service-quality/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.score").value(4.5));
    }

    @Test
    @DisplayName("商家对比分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testCompareShops_Success() throws Exception {
        when(biShopAnalysisService.compareShops(anyList(), anyString()))
                .thenReturn(Map.of("comparison", "data"));

        mockMvc.perform(get("/api/admin/bi/analysis/shops/compare")
                        .param("merchantIds", "1,2,3")
                        .param("metric", "sales")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取产品销售趋势分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetSalesTrendAnalysis_Success() throws Exception {
        when(biProductAnalysisService.getSalesTrendAnalysis(anyLong(), anyString(), anyString(), anyString()))
                .thenReturn(Map.of("trend", "data"));

        mockMvc.perform(get("/api/admin/bi/analysis/products/sales-trend/1")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .param("period", "day")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取产品库存周转分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetInventoryTurnoverAnalysis_Success() throws Exception {
        when(biProductAnalysisService.getInventoryTurnoverAnalysis(anyString(), anyString()))
                .thenReturn(Map.of("turnover", 5.5));

        mockMvc.perform(get("/api/admin/bi/analysis/products/inventory-turnover")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取 ABC 分类分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetAbcClassification_Success() throws Exception {
        when(biProductAnalysisService.getAbcClassification(anyString()))
                .thenReturn(Map.of("classification", "data"));

        mockMvc.perform(get("/api/admin/bi/analysis/products/abc-classification")
                        .param("category", "all")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取热门产品 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetHotSellingProducts_Success() throws Exception {
        when(biProductAnalysisService.getHotSellingProducts(anyInt()))
                .thenReturn(Map.of("products", new Object[]{}));

        mockMvc.perform(get("/api/admin/bi/analysis/products/hot-selling")
                        .param("limit", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取营销活动参与度分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetCampaignParticipationAnalysis_Success() throws Exception {
        when(biMarketingAnalysisService.getCampaignParticipation(anyLong(), anyString(), anyString()))
                .thenReturn(Map.of("participation", 500));

        mockMvc.perform(get("/api/admin/bi/analysis/marketing/campaigns/1/participation")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取营销活动转化率分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetConversionRateAnalysis_Success() throws Exception {
        when(biMarketingAnalysisService.getConversionRateAnalysis(anyLong(), anyString(), anyString()))
                .thenReturn(Map.of("conversionRate", 0.15));

        mockMvc.perform(get("/api/admin/bi/analysis/marketing/campaigns/1/conversion")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取营销活动 ROI 分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetRoiAnalysis_Success() throws Exception {
        when(biMarketingAnalysisService.getRoiAnalysis(anyLong(), anyString(), anyString()))
                .thenReturn(Map.of("roi", 2.5));

        mockMvc.perform(get("/api/admin/bi/analysis/marketing/campaigns/1/roi")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取多维度分析 - 时间维度 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testAnalyzeByTimeDimension_Success() throws Exception {
        when(biMultiDimensionAnalysisService.analyzeByTimeDimension(anyString(), anyList()))
                .thenReturn(Map.of("analysis", "data"));

        mockMvc.perform(get("/api/admin/bi/analysis/multi-dimension/time")
                        .param("period", "day")
                        .param("metrics", "sales,orders")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取多维度分析 - 分类维度 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testAnalyzeByCategoryDimension_Success() throws Exception {
        when(biMultiDimensionAnalysisService.analyzeByCategoryDimension(anyString(), anyList()))
                .thenReturn(Map.of("analysis", "data"));

        mockMvc.perform(get("/api/admin/bi/analysis/multi-dimension/category")
                        .param("categoryType", "product")
                        .param("metrics", "sales,orders,users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("自定义多维度分析 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testCustomDimensionAnalysis_Success() throws Exception {
        when(biMultiDimensionAnalysisService.customDimensionAnalysis(anyList(), anyList(), anyMap()))
                .thenReturn(Map.of("analysis", "data"));

        mockMvc.perform(get("/api/admin/bi/analysis/multi-dimension/custom")
                        .param("dimensions", "time,region,category")
                        .param("metrics", "sales,orders")
                        .param("filters", "{\"status\": \"active\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("未授权访问")
    @WithMockUser(roles = "USER")
    void testUnauthorizedAccess() throws Exception {
        mockMvc.perform(get("/api/admin/bi/analysis/users/growth")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("参数验证 - 缺少必需参数")
    @WithMockUser(roles = "ADMIN")
    void testMissingRequiredParameters() throws Exception {
        mockMvc.perform(get("/api/admin/bi/analysis/users/growth")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("参数验证 - 日期格式错误")
    @WithMockUser(roles = "ADMIN")
    void testInvalidDateFormat() throws Exception {
        mockMvc.perform(get("/api/admin/bi/analysis/users/growth")
                        .param("startDate", "invalid-date")
                        .param("endDate", "2024-12-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }
}
