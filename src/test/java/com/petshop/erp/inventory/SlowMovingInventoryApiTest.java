package com.petshop.erp.inventory;

import com.petshop.entity.SlowMovingInventory;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("滞销库存管理 API 测试")
class SlowMovingInventoryApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建滞销库存记录 - 成功")
    void testCreateSlowMovingInventory_Success() throws Exception {
        SlowMovingInventory slowMoving = createTestSlowMoving();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/slow-moving-inventory/create")
                .content(asJsonString(slowMoving)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询滞销库存列表 - 成功")
    void testGetSlowMovingInventoryList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/slow-moving-inventory/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按滞销等级筛选 - 成功")
    void testGetSlowMovingInventoryList_ByLevel_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/slow-moving-inventory/list")
                .param("slowLevel", "HIGH")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按滞销天数筛选 - 成功")
    void testGetSlowMovingInventoryList_ByDays_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/slow-moving-inventory/list")
                .param("minDays", "30")
                .param("maxDays", "90")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询滞销库存详情 - 成功")
    void testGetSlowMovingInventoryDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/slow-moving-inventory/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("制定促销方案 - 成功")
    void testCreatePromotionPlan_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/slow-moving-inventory/{id}/promotion", testId)
                .param("promotionType", "DISCOUNT")
                .param("discount", "0.7")
                .param("planDesc", "七折促销"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("处理滞销库存 - 成功")
    void testProcessSlowMovingInventory_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/slow-moving-inventory/{id}/process", testId)
                .param("processMethod", "PROMOTION")
                .param("processor", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询滞销库存列表 - 成功")
    void testGetSlowMovingProducts_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/slow-moving-inventory/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计滞销金额 - 成功")
    void testGetSlowMovingAmountStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/slow-moving-inventory/statistics/amount"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计滞销商品类别分布 - 成功")
    void testGetSlowMovingCategoryStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/slow-moving-inventory/statistics/category"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询滞销趋势 - 成功")
    void testGetSlowMovingTrend_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/slow-moving-inventory/trend")
                .param("startDate", "2024-01-01")
                .param("endDate", "2024-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private SlowMovingInventory createTestSlowMoving() {
        SlowMovingInventory slowMoving = new SlowMovingInventory();
        slowMoving.setProductId(1L);
        slowMoving.setProductName("滞销商品");
        slowMoving.setWarehouseId(1L);
        slowMoving.setStockQuantity(100);
        slowMoving.setSlowDays(60);
        slowMoving.setSlowLevel("MEDIUM");
        slowMoving.setLastSaleTime(LocalDateTime.now().minusDays(60));
        slowMoving.setCreateTime(LocalDateTime.now());
        
        return slowMoving;
    }
}
