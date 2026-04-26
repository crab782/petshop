package com.petshop.erp.inventory;

import com.petshop.entity.InventoryWarning;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("库存预警管理 API 测试")
class InventoryWarningApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建库存预警记录 - 成功")
    void testCreateInventoryWarning_Success() throws Exception {
        InventoryWarning warning = createTestWarning();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/inventory-warning/create")
                .content(asJsonString(warning)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询库存预警列表 - 成功")
    void testGetInventoryWarningList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-warning/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按预警类型筛选 - 成功")
    void testGetInventoryWarningList_ByType_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-warning/list")
                .param("warningType", "LOW_STOCK")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按预警级别筛选 - 成功")
    void testGetInventoryWarningList_ByLevel_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-warning/list")
                .param("warningLevel", "HIGH")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询库存预警详情 - 成功")
    void testGetInventoryWarningDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-warning/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("处理库存预警 - 成功")
    void testProcessInventoryWarning_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/inventory-warning/{id}/process", testId)
                .param("processResult", "已补货")
                .param("processor", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("忽略库存预警 - 成功")
    void testIgnoreInventoryWarning_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/inventory-warning/{id}/ignore", testId)
                .param("ignoreReason", "暂时不需要处理"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待处理预警列表 - 成功")
    void testGetPendingWarnings_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-warning/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询库存不足商品列表 - 成功")
    void testGetLowStockProducts_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-warning/low-stock"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询库存积压商品列表 - 成功")
    void testGetOverstockProducts_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-warning/overstock"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计预警类型分布 - 成功")
    void testGetWarningTypeStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-warning/statistics/type"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("设置库存预警阈值 - 成功")
    void testSetWarningThreshold_Success() throws Exception {
        Long productId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/inventory-warning/product/{productId}/threshold", productId)
                .param("minStock", "10")
                .param("maxStock", "100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    private InventoryWarning createTestWarning() {
        InventoryWarning warning = new InventoryWarning();
        warning.setProductId(1L);
        warning.setProductName("测试商品");
        warning.setWarehouseId(1L);
        warning.setWarningType("LOW_STOCK");
        warning.setWarningLevel("HIGH");
        warning.setCurrentStock(5);
        warning.setThresholdStock(10);
        warning.setWarningStatus("PENDING");
        warning.setWarningTime(LocalDateTime.now());
        
        return warning;
    }
}
