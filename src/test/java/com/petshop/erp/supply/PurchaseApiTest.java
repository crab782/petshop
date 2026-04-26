package com.petshop.erp.supply;

import com.petshop.entity.Purchase;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("采购管理 API 测试")
class PurchaseApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建采购订单 - 成功")
    void testCreatePurchase_Success() throws Exception {
        Purchase purchase = createTestPurchase();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/purchase/create")
                .content(asJsonString(purchase)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists())
                .andExpect(jsonPath("$.data.purchaseNo").exists());
    }
    
    @Test
    @DisplayName("分页查询采购订单列表 - 成功")
    void testGetPurchaseList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/purchase/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按采购单号搜索 - 成功")
    void testGetPurchaseList_ByPurchaseNo_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/purchase/list")
                .param("purchaseNo", "PUR20240101001")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按供应商 ID 筛选 - 成功")
    void testGetPurchaseList_BySupplierId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/purchase/list")
                .param("supplierId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按采购状态筛选 - 成功")
    void testGetPurchaseList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/purchase/list")
                .param("status", "PENDING")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询采购订单详情 - 成功")
    void testGetPurchaseDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/purchase/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新采购订单 - 成功")
    void testUpdatePurchase_Success() throws Exception {
        Long testId = 1L;
        Purchase purchase = createTestPurchase();
        purchase.setId(testId);
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/purchase/update")
                .content(asJsonString(purchase)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核采购订单 - 成功")
    void testApprovePurchase_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/purchase/{id}/approve", testId)
                .param("opinion", ErpTestConstants.DEFAULT_OPINION))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("驳回采购订单 - 成功")
    void testRejectPurchase_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/purchase/{id}/reject", testId)
                .param("reason", ErpTestConstants.DEFAULT_REJECTION_REASON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("确认采购入库 - 成功")
    void testConfirmPurchaseInbound_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/purchase/{id}/inbound", testId)
                .param("warehouseId", "1")
                .param("operator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待审核采购订单 - 成功")
    void testGetPendingPurchases_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/purchase/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计采购金额 - 成功")
    void testGetPurchaseAmountStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/purchase/statistics/amount"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计供应商采购排行 - 成功")
    void testGetSupplierPurchaseRanking_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/purchase/statistics/supplier-ranking"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询采购趋势 - 成功")
    void testGetPurchaseTrend_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/purchase/trend")
                .param("startDate", "2024-01-01")
                .param("endDate", "2024-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private Purchase createTestPurchase() {
        Purchase purchase = new Purchase();
        purchase.setPurchaseNo("PUR20240101001");
        purchase.setSupplierId(1L);
        purchase.setTotalAmount(BigDecimal.valueOf(10000));
        purchase.setStatus("PENDING");
        purchase.setPurchaseTime(LocalDateTime.now());
        purchase.setExpectedDeliveryTime(LocalDateTime.now().plusDays(7));
        
        return purchase;
    }
}
