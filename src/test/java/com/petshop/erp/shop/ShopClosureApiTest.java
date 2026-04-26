package com.petshop.erp.shop;

import com.petshop.entity.ShopClosure;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("店铺关店管理 API 测试")
class ShopClosureApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建店铺关店记录 - 成功")
    void testCreateShopClosure_Success() throws Exception {
        ShopClosure shopClosure = createTestShopClosure();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/shop-closure/create")
                .content(asJsonString(shopClosure)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists())
                .andExpect(jsonPath("$.data.shopName").value(ErpTestConstants.TEST_SHOP_NAME));
    }
    
    @Test
    @DisplayName("分页查询店铺关店列表 - 成功")
    void testGetShopClosureList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按店铺 ID 查询关店列表 - 成功")
    void testGetShopClosureList_ByShopId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/list")
                .param("shopId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按关店类型筛选 - 成功")
    void testGetShopClosureList_ByType_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/list")
                .param("closureType", "VOLUNTARY")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按关店状态筛选 - 成功")
    void testGetShopClosureList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/list")
                .param("closureStatus", "PENDING")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询店铺关店详情 - 成功")
    void testGetShopClosureDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新店铺关店记录 - 成功")
    void testUpdateShopClosure_Success() throws Exception {
        Long testId = 1L;
        ShopClosure shopClosure = createTestShopClosure();
        shopClosure.setId(testId);
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-closure/update")
                .content(asJsonString(shopClosure)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核通过关店申请 - 成功")
    void testApproveShopClosure_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-closure/{id}/approve", testId)
                .param("opinion", ErpTestConstants.DEFAULT_OPINION))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核拒绝关店申请 - 成功")
    void testRejectShopClosure_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-closure/{id}/reject", testId)
                .param("reason", ErpTestConstants.DEFAULT_REJECTION_REASON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("撤销关店申请 - 成功")
    void testCancelShopClosure_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-closure/{id}/cancel", testId)
                .param("cancelReason", "撤销申请"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("恢复店铺营业 - 成功")
    void testReopenShop_Success() throws Exception {
        Long shopId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-closure/shop/{shopId}/reopen", shopId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待审核关店列表 - 成功")
    void testGetPendingClosures_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询已审核关店列表 - 成功")
    void testGetProcessedClosures_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/processed"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计关店原因分布 - 成功")
    void testGetClosureReasonStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/statistics/reason"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计关店类型分布 - 成功")
    void testGetClosureTypeStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/statistics/type"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询店铺关店历史 - 成功")
    void testGetShopClosureHistory_Success() throws Exception {
        Long shopId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-closure/shop/{shopId}/history", shopId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("强制关店 - 成功")
    void testForceCloseShop_Success() throws Exception {
        Long shopId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/shop-closure/shop/{shopId}/force-close", shopId)
                .param("reason", "严重违规")
                .param("operator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    private ShopClosure createTestShopClosure() {
        ShopClosure shopClosure = new ShopClosure();
        shopClosure.setShopId(1L);
        shopClosure.setShopName(ErpTestConstants.TEST_SHOP_NAME);
        shopClosure.setClosureType("VOLUNTARY");
        shopClosure.setClosureReason("个人原因");
        shopClosure.setClosureStatus("PENDING");
        shopClosure.setApplicationTime(LocalDateTime.now());
        shopClosure.setExpectedClosureTime(LocalDateTime.now().plusDays(7));
        
        return shopClosure;
    }
}
