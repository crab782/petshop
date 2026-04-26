package com.petshop.erp.product;

import com.petshop.entity.ProductAudit;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("商品审核管理 API 测试")
class ProductAuditApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建商品审核记录 - 成功")
    void testCreateProductAudit_Success() throws Exception {
        ProductAudit productAudit = createTestProductAudit();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-audit/create")
                .content(asJsonString(productAudit)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists())
                .andExpect(jsonPath("$.data.productName").value(ErpTestConstants.TEST_PRODUCT_NAME));
    }
    
    @Test
    @DisplayName("分页查询商品审核列表 - 成功")
    void testGetProductAuditList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按关键字搜索商品审核 - 成功")
    void testGetProductAuditList_WithKeyword_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/list")
                .param("keyword", ErpTestConstants.DEFAULT_KEYWORD)
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按审核状态筛选商品审核 - 成功")
    void testGetProductAuditList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/list")
                .param("auditStatus", String.valueOf(ErpTestConstants.AUDIT_STATUS_PENDING))
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按商家 ID 筛选商品审核 - 成功")
    void testGetProductAuditList_ByMerchantId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/list")
                .param("merchantId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询商品审核详情 - 成功")
    void testGetProductAuditDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核通过商品 - 成功")
    void testApproveProduct_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-audit/{id}/approve", testId)
                .param("opinion", ErpTestConstants.DEFAULT_OPINION))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核拒绝商品 - 成功")
    void testRejectProduct_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-audit/{id}/reject", testId)
                .param("reason", ErpTestConstants.DEFAULT_REJECTION_REASON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待审核商品列表 - 成功")
    void testGetPendingProductAudits_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询商品历史审核记录 - 成功")
    void testGetProductAuditHistory_Success() throws Exception {
        Long productId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/product/{productId}/history", productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("批量审核商品 - 成功")
    void testBatchAuditProduct_Success() throws Exception {
        Long[] ids = {1L, 2L, 3L};
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-audit/batch-audit")
                .content(asJsonString(ids))
                .param("approved", "true")
                .param("opinion", ErpTestConstants.DEFAULT_OPINION))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("批量驳回商品审核 - 成功")
    void testBatchRejectProduct_Success() throws Exception {
        Long[] ids = {1L, 2L, 3L};
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-audit/batch-audit")
                .content(asJsonString(ids))
                .param("approved", "false")
                .param("opinion", ErpTestConstants.DEFAULT_REJECTION_REASON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("组合条件查询商品审核 - 成功")
    void testGetProductAuditList_CombinedConditions_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/list")
                .param("keyword", ErpTestConstants.DEFAULT_KEYWORD)
                .param("auditStatus", String.valueOf(ErpTestConstants.AUDIT_STATUS_PENDING))
                .param("merchantId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询商品审核统计信息 - 成功")
    void testGetProductAuditStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询商家审核通过率 - 成功")
    void testGetMerchantAuditPassRate_Success() throws Exception {
        Long merchantId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-audit/merchant/{merchantId}/pass-rate", merchantId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private ProductAudit createTestProductAudit() {
        ProductAudit productAudit = new ProductAudit();
        productAudit.setProductId(1L);
        productAudit.setProductName(ErpTestConstants.TEST_PRODUCT_NAME);
        productAudit.setMerchantId(1L);
        productAudit.setMerchantName(ErpTestConstants.TEST_MERCHANT_NAME);
        productAudit.setAuditType(1);
        productAudit.setAuditStatus(ErpTestConstants.AUDIT_STATUS_PENDING);
        productAudit.setApplicationTime(LocalDateTime.now());
        
        return productAudit;
    }
}
