package com.petshop.erp.shop;

import com.petshop.entity.ShopViolation;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("店铺违规管理 API 测试")
class ShopViolationApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建店铺违规记录 - 成功")
    void testCreateShopViolation_Success() throws Exception {
        ShopViolation violation = createTestViolation();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/shop-violation/create")
                .content(asJsonString(violation)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists())
                .andExpect(jsonPath("$.data.violationType").value("TEST_TYPE"));
    }
    
    @Test
    @DisplayName("分页查询店铺违规列表 - 成功")
    void testGetShopViolationList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按店铺 ID 查询违规列表 - 成功")
    void testGetShopViolationList_ByShopId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/list")
                .param("shopId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按违规类型筛选 - 成功")
    void testGetShopViolationList_ByType_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/list")
                .param("violationType", "SELL_FAKE_GOODS")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按违规等级筛选 - 成功")
    void testGetShopViolationList_ByLevel_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/list")
                .param("violationLevel", "SERIOUS")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询店铺违规详情 - 成功")
    void testGetShopViolationDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新店铺违规记录 - 成功")
    void testUpdateShopViolation_Success() throws Exception {
        Long testId = 1L;
        ShopViolation violation = createTestViolation();
        violation.setId(testId);
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-violation/update")
                .content(asJsonString(violation)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("处理店铺违规 - 成功")
    void testProcessShopViolation_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-violation/{id}/process", testId)
                .param("processResult", "已处理")
                .param("processor", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("撤销店铺违规记录 - 成功")
    void testCancelShopViolation_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-violation/{id}/cancel", testId)
                .param("cancelReason", "误判"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("删除店铺违规记录 - 成功")
    void testDeleteShopViolation_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .delete("/api/admin/erp/shop-violation/delete/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待处理违规列表 - 成功")
    void testGetPendingViolations_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询已处理违规列表 - 成功")
    void testGetProcessedViolations_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/processed"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计店铺违规次数 - 成功")
    void testCountShopViolations_Success() throws Exception {
        Long shopId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/shop/{shopId}/count", shopId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计违规类型分布 - 成功")
    void testGetViolationTypeStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/statistics/type"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计违规等级分布 - 成功")
    void testGetViolationLevelStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-violation/statistics/level"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("批量处理违规记录 - 成功")
    void testBatchProcessViolations_Success() throws Exception {
        Long[] ids = {1L, 2L, 3L};
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-violation/batch-process")
                .content(asJsonString(ids))
                .param("processResult", "批量处理")
                .param("processor", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    private ShopViolation createTestViolation() {
        ShopViolation violation = new ShopViolation();
        violation.setShopId(1L);
        violation.setShopName(ErpTestConstants.TEST_SHOP_NAME);
        violation.setViolationType("TEST_TYPE");
        violation.setViolationLevel("NORMAL");
        violation.setViolationDesc("测试违规描述");
        violation.setFineAmount(BigDecimal.valueOf(100));
        violation.setViolationTime(LocalDateTime.now());
        violation.setProcessStatus(0);
        
        return violation;
    }
}
