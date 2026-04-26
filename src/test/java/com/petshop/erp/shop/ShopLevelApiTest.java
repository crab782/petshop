package com.petshop.erp.shop;

import com.petshop.entity.ShopLevel;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("店铺等级管理 API 测试")
class ShopLevelApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建店铺等级 - 成功")
    void testCreateShopLevel_Success() throws Exception {
        ShopLevel shopLevel = createTestShopLevel();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/shop-level/create")
                .content(asJsonString(shopLevel)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists())
                .andExpect(jsonPath("$.data.levelName").value("测试等级"));
    }
    
    @Test
    @DisplayName("分页查询店铺等级列表 - 成功")
    void testGetShopLevelList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-level/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("查询店铺等级详情 - 成功")
    void testGetShopLevelDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-level/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新店铺等级 - 成功")
    void testUpdateShopLevel_Success() throws Exception {
        Long testId = 1L;
        ShopLevel shopLevel = createTestShopLevel();
        shopLevel.setId(testId);
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-level/update")
                .content(asJsonString(shopLevel)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("删除店铺等级 - 成功")
    void testDeleteShopLevel_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .delete("/api/admin/erp/shop-level/delete/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询所有启用状态的等级 - 成功")
    void testGetEnabledShopLevels_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-level/enabled"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("按等级代码查询 - 成功")
    void testGetShopLevel_ByCode_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-level/code/LEVEL_1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("店铺等级升级 - 成功")
    void testUpgradeShopLevel_Success() throws Exception {
        Long shopId = 1L;
        Long targetLevelId = 2L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-level/shop/{shopId}/upgrade", shopId)
                .param("targetLevelId", String.valueOf(targetLevelId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("店铺等级降级 - 成功")
    void testDowngradeShopLevel_Success() throws Exception {
        Long shopId = 1L;
        Long targetLevelId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-level/shop/{shopId}/downgrade", shopId)
                .param("targetLevelId", String.valueOf(targetLevelId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询店铺等级变更历史 - 成功")
    void testGetShopLevelChangeHistory_Success() throws Exception {
        Long shopId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-level/shop/{shopId}/history", shopId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("批量设置店铺等级 - 成功")
    void testBatchSetShopLevel_Success() throws Exception {
        Long[] shopIds = {1L, 2L, 3L};
        Long levelId = 2L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-level/batch-set")
                .content(asJsonString(shopIds))
                .param("levelId", String.valueOf(levelId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询等级统计信息 - 成功")
    void testGetLevelStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-level/statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private ShopLevel createTestShopLevel() {
        ShopLevel shopLevel = new ShopLevel();
        shopLevel.setLevelCode("TEST_LEVEL");
        shopLevel.setLevelName("测试等级");
        shopLevel.setLevel(1);
        shopLevel.setDescription("测试等级描述");
        shopLevel.setMinScore(BigDecimal.valueOf(60));
        shopLevel.setMaxScore(BigDecimal.valueOf(70));
        shopLevel.setPrivileges("测试权益");
        shopLevel.setStatus(1);
        shopLevel.setCreateTime(LocalDateTime.now());
        
        return shopLevel;
    }
}
