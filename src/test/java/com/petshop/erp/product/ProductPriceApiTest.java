package com.petshop.erp.product;

import com.petshop.entity.ProductPrice;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("商品价格管理 API 测试")
class ProductPriceApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建商品价格记录 - 成功")
    void testCreateProductPrice_Success() throws Exception {
        ProductPrice price = createTestPrice();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-price/create")
                .content(asJsonString(price)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询商品价格列表 - 成功")
    void testGetProductPriceList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按商品 ID 查询价格记录 - 成功")
    void testGetProductPriceList_ByProductId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/list")
                .param("productId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按价格区间筛选 - 成功")
    void testGetProductPriceList_ByPriceRange_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/list")
                .param("minPrice", "10")
                .param("maxPrice", "100")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询商品价格详情 - 成功")
    void testGetProductPriceDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新商品价格 - 成功")
    void testUpdateProductPrice_Success() throws Exception {
        Long testId = 1L;
        ProductPrice price = createTestPrice();
        price.setId(testId);
        price.setPrice(BigDecimal.valueOf(99.99));
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-price/update")
                .content(asJsonString(price)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("调整商品价格 - 成功")
    void testAdjustProductPrice_Success() throws Exception {
        Long productId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-price/product/{productId}/adjust", productId)
                .param("adjustType", "INCREASE")
                .param("adjustValue", "10")
                .param("reason", "成本上涨"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("批量调整价格 - 成功")
    void testBatchAdjustPrice_Success() throws Exception {
        Long[] productIds = {1L, 2L, 3L};
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-price/batch-adjust")
                .content(asJsonString(productIds))
                .param("adjustType", "DECREASE")
                .param("adjustValue", "5")
                .param("reason", "促销活动"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("监控价格异常 - 成功")
    void testMonitorPriceAbnormal_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/monitor/abnormal"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询价格低于成本价的商品 - 成功")
    void testGetPriceBelowCost_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/below-cost"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询价格波动异常的商品 - 成功")
    void testGetPriceFluctuationAbnormal_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/fluctuation-abnormal"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("设置价格预警 - 成功")
    void testSetPriceWarning_Success() throws Exception {
        Long productId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-price/product/{productId}/warning", productId)
                .param("minPrice", "50")
                .param("maxPrice", "200"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询价格历史记录 - 成功")
    void testGetPriceHistory_Success() throws Exception {
        Long productId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/product/{productId}/history", productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计价格区间分布 - 成功")
    void testGetPriceRangeStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/statistics/range"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计平均价格 - 成功")
    void testGetAveragePrice_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/statistics/average"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询价格趋势 - 成功")
    void testGetPriceTrend_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-price/trend")
                .param("startDate", "2024-01-01")
                .param("endDate", "2024-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private ProductPrice createTestPrice() {
        ProductPrice price = new ProductPrice();
        price.setProductId(1L);
        price.setProductName(ErpTestConstants.TEST_PRODUCT_NAME);
        price.setMerchantId(1L);
        price.setPrice(BigDecimal.valueOf(88.88));
        price.setCostPrice(BigDecimal.valueOf(50.00));
        price.setOriginalPrice(BigDecimal.valueOf(120.00));
        price.setDiscount(BigDecimal.valueOf(0.74));
        price.setCurrency("CNY");
        price.setPriceStatus(1);
        price.setEffectiveTime(LocalDateTime.now());
        price.setExpiryTime(LocalDateTime.now().plusDays(30));
        
        return price;
    }
}
