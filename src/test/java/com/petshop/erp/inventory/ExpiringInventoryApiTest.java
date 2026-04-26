package com.petshop.erp.inventory;

import com.petshop.entity.ExpiringInventory;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("过期库存管理 API 测试")
class ExpiringInventoryApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建过期库存记录 - 成功")
    void testCreateExpiringInventory_Success() throws Exception {
        ExpiringInventory expiring = createTestExpiring();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/expiring-inventory/create")
                .content(asJsonString(expiring)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询过期库存列表 - 成功")
    void testGetExpiringInventoryList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/expiring-inventory/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按过期状态筛选 - 成功")
    void testGetExpiringInventoryList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/expiring-inventory/list")
                .param("expiringStatus", "EXPIRING_SOON")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按过期天数范围筛选 - 成功")
    void testGetExpiringInventoryList_ByDays_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/expiring-inventory/list")
                .param("minDays", "1")
                .param("maxDays", "30")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询过期库存详情 - 成功")
    void testGetExpiringInventoryDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/expiring-inventory/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("处理过期库存 - 成功")
    void testProcessExpiringInventory_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/expiring-inventory/{id}/process", testId)
                .param("processMethod", "RETURN")
                .param("processor", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("报损过期库存 - 成功")
    void testWriteOffExpiringInventory_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/expiring-inventory/{id}/writeoff", testId)
                .param("writeoffReason", "已过期")
                .param("operator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询即将过期商品列表 - 成功")
    void testGetExpiringSoonProducts_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/expiring-inventory/expiring-soon")
                .param("days", "30"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询已过期商品列表 - 成功")
    void testGetExpiredProducts_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/expiring-inventory/expired"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计过期库存金额 - 成功")
    void testGetExpiringAmountStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/expiring-inventory/statistics/amount"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计过期原因分布 - 成功")
    void testGetExpiringReasonStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/expiring-inventory/statistics/reason"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询过期预警阈值设置 - 成功")
    void testGetExpiringWarningThreshold_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/expiring-inventory/warning-threshold"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("设置过期预警天数 - 成功")
    void testSetExpiringWarningDays_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/expiring-inventory/warning-days")
                .param("warningDays", "30"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    private ExpiringInventory createTestExpiring() {
        ExpiringInventory expiring = new ExpiringInventory();
        expiring.setProductId(1L);
        expiring.setProductName("临期商品");
        expiring.setWarehouseId(1L);
        expiring.setBatchNo("BATCH001");
        expiring.setProductionDate(LocalDateTime.now().minusMonths(6));
        expiring.setExpiryDate(LocalDateTime.now().plusDays(30));
        expiring.setExpiringStatus("EXPIRING_SOON");
        expiring.setStockQuantity(50);
        expiring.setCreateTime(LocalDateTime.now());
        
        return expiring;
    }
}
