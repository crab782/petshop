package com.petshop.erp.finance;

import com.petshop.entity.PlatformRevenue;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("平台营收管理 API 测试")
class PlatformRevenueApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建平台营收记录 - 成功")
    void testCreatePlatformRevenue_Success() throws Exception {
        PlatformRevenue revenue = createTestRevenue();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/platform-revenue/create")
                .content(asJsonString(revenue)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询平台营收列表 - 成功")
    void testGetPlatformRevenueList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按日期范围筛选营收 - 成功")
    void testGetPlatformRevenueList_ByDateRange_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/list")
                .param("startDate", "2024-01-01")
                .param("endDate", "2024-12-31")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按营收类型筛选 - 成功")
    void testGetPlatformRevenueList_ByType_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/list")
                .param("revenueType", "SERVICE")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询营收详情 - 成功")
    void testGetPlatformRevenueDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("统计总营收 - 成功")
    void testGetTotalRevenue_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/statistics/total"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计日营收 - 成功")
    void testGetDailyRevenue_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/statistics/daily")
                .param("date", "2024-01-01"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计月营收 - 成功")
    void testGetMonthlyRevenue_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/statistics/monthly")
                .param("month", "2024-01"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计年营收 - 成功")
    void testGetYearlyRevenue_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/statistics/yearly")
                .param("year", "2024"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计营收类型分布 - 成功")
    void testGetRevenueTypeStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/statistics/type"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询营收趋势 - 成功")
    void testGetRevenueTrend_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/trend")
                .param("startDate", "2024-01-01")
                .param("endDate", "2024-12-31")
                .param("granularity", "MONTH"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计商家营收排行 - 成功")
    void testGetMerchantRevenueRanking_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/statistics/merchant-ranking")
                .param("limit", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询营收同比增长率 - 成功")
    void testGetRevenueGrowthRate_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/platform-revenue/statistics/growth-rate")
                .param("currentMonth", "2024-01")
                .param("lastMonth", "2023-12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private PlatformRevenue createTestRevenue() {
        PlatformRevenue revenue = new PlatformRevenue();
        revenue.setRevenueType("SERVICE");
        revenue.setAmount(BigDecimal.valueOf(10000));
        revenue.setOrderId(1L);
        revenue.setMerchantId(1L);
        revenue.setRevenueTime(LocalDateTime.now());
        revenue.setRemark("测试营收记录");
        
        return revenue;
    }
}
