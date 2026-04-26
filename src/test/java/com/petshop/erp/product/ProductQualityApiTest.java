package com.petshop.erp.product;

import com.petshop.entity.ProductQuality;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("商品质量管理 API 测试")
class ProductQualityApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建商品质量记录 - 成功")
    void testCreateProductQuality_Success() throws Exception {
        ProductQuality quality = createTestQuality();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-quality/create")
                .content(asJsonString(quality)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询商品质量列表 - 成功")
    void testGetProductQualityList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按商品 ID 查询质量记录 - 成功")
    void testGetProductQualityList_ByProductId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/list")
                .param("productId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按质量等级筛选 - 成功")
    void testGetProductQualityList_ByLevel_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/list")
                .param("qualityLevel", "A")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按质检状态筛选 - 成功")
    void testGetProductQualityList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/list")
                .param("checkStatus", "PASS")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询商品质量详情 - 成功")
    void testGetProductQualityDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新商品质量记录 - 成功")
    void testUpdateProductQuality_Success() throws Exception {
        Long testId = 1L;
        ProductQuality quality = createTestQuality();
        quality.setId(testId);
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-quality/update")
                .content(asJsonString(quality)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("执行质量抽检 - 成功")
    void testExecuteQualityCheck_Success() throws Exception {
        Long productId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-quality/product/{productId}/check", productId)
                .param("checkResult", "PASS")
                .param("checker", "admin")
                .param("score", "95"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("记录质量问题 - 成功")
    void testRecordQualityIssue_Success() throws Exception {
        Long productId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-quality/product/{productId}/issue", productId)
                .param("issueType", "QUALITY_DEFECT")
                .param("issueDesc", "发现质量问题")
                .param("severity", "HIGH"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("处理质量问题 - 成功")
    void testProcessQualityIssue_Success() throws Exception {
        Long issueId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-quality/issue/{issueId}/process", issueId)
                .param("processResult", "已处理")
                .param("processor", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待质检商品列表 - 成功")
    void testGetPendingCheckProducts_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/pending-check"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询质检不合格商品 - 成功")
    void testGetFailedCheckProducts_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/failed-check"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计质量等级分布 - 成功")
    void testGetQualityLevelStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/statistics/level"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计质检通过率 - 成功")
    void testGetCheckPassRateStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/statistics/pass-rate"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询商家质量评分 - 成功")
    void testGetMerchantQualityScore_Success() throws Exception {
        Long merchantId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-quality/merchant/{merchantId}/score", merchantId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("批量质检商品 - 成功")
    void testBatchQualityCheck_Success() throws Exception {
        Long[] productIds = {1L, 2L, 3L};
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-quality/batch-check")
                .content(asJsonString(productIds))
                .param("checkResult", "PASS")
                .param("checker", "admin")
                .param("score", "90"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    private ProductQuality createTestQuality() {
        ProductQuality quality = new ProductQuality();
        quality.setProductId(1L);
        quality.setProductName(ErpTestConstants.TEST_PRODUCT_NAME);
        quality.setMerchantId(1L);
        quality.setQualityLevel("A");
        quality.setCheckStatus("PENDING");
        quality.setCheckTime(LocalDateTime.now());
        quality.setScore(95);
        
        return quality;
    }
}
