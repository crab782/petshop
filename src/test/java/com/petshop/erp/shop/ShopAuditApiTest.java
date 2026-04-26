package com.petshop.erp.shop;

import com.petshop.entity.ShopAudit;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("店铺审核管理 API 测试")
class ShopAuditApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建店铺审核记录 - 成功")
    void testCreateShopAudit_Success() throws Exception {
        ShopAudit shopAudit = createTestShopAudit();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/shop-audit/create")
                .content(asJsonString(shopAudit)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists())
                .andExpect(jsonPath("$.data.shopName").value(ErpTestConstants.TEST_SHOP_NAME));
    }
    
    @Test
    @DisplayName("分页查询店铺审核列表 - 成功")
    void testGetShopAuditList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按关键字搜索店铺审核列表 - 成功")
    void testGetShopAuditList_WithKeyword_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/list")
                .param("keyword", ErpTestConstants.DEFAULT_KEYWORD)
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按审核类型筛选店铺审核列表 - 成功")
    void testGetShopAuditList_WithAuditType_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/list")
                .param("auditType", String.valueOf(ErpTestConstants.AUDIT_TYPE_OPEN))
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按审核状态筛选店铺审核列表 - 成功")
    void testGetShopAuditList_WithAuditStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/list")
                .param("auditStatus", String.valueOf(ErpTestConstants.AUDIT_STATUS_PENDING))
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询店铺审核详情 - 成功")
    void testGetShopAuditDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核通过店铺 - 成功")
    void testApproveShopAudit_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-audit/{id}/approve", testId)
                .param("opinion", ErpTestConstants.DEFAULT_OPINION))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核拒绝店铺 - 成功")
    void testRejectShopAudit_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-audit/{id}/reject", testId)
                .param("reason", ErpTestConstants.DEFAULT_REJECTION_REASON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待审核店铺列表 - 成功")
    void testGetPendingShopAudits_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询店铺历史审核记录 - 成功")
    void testGetShopAuditHistory_Success() throws Exception {
        Long shopId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/shop/{shopId}/history", shopId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("创建店铺审核记录 - 参数验证失败")
    void testCreateShopAudit_ValidationFailed() throws Exception {
        ShopAudit shopAudit = new ShopAudit();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/shop-audit/create")
                .content(asJsonString(shopAudit)))
                .andExpect(status().isBadRequest());
    }
    
    @Test
    @DisplayName("查询不存在的店铺审核详情 - 返回 404")
    void testGetNonExistentShopAuditDetail() throws Exception {
        Long nonExistentId = 999999L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/{id}", nonExistentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(404));
    }
    
    @Test
    @DisplayName("分页参数边界测试 - 第一页")
    void testGetShopAuditList_FirstPage() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/list")
                .param("pageNum", "1")
                .param("pageSize", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("分页参数边界测试 - 大页码")
    void testGetShopAuditList_LargePageNumber() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/list")
                .param("pageNum", "9999")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray());
    }
    
    @Test
    @DisplayName("组合条件查询店铺审核列表 - 成功")
    void testGetShopAuditList_CombinedConditions_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-audit/list")
                .param("keyword", ErpTestConstants.DEFAULT_KEYWORD)
                .param("auditType", String.valueOf(ErpTestConstants.AUDIT_TYPE_OPEN))
                .param("auditStatus", String.valueOf(ErpTestConstants.AUDIT_STATUS_PENDING))
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    private ShopAudit createTestShopAudit() {
        ShopAudit shopAudit = new ShopAudit();
        shopAudit.setShopName(ErpTestConstants.TEST_SHOP_NAME);
        shopAudit.setMerchantId(1L);
        shopAudit.setAuditType(ErpTestConstants.AUDIT_TYPE_OPEN);
        shopAudit.setAuditStatus(ErpTestConstants.AUDIT_STATUS_PENDING);
        shopAudit.setApplicationTime(LocalDateTime.now());
        
        Map<String, Object> shopInfo = new HashMap<>();
        shopInfo.put("name", ErpTestConstants.TEST_SHOP_NAME);
        shopInfo.put("address", "测试地址");
        shopInfo.put("contactPerson", "张三");
        shopInfo.put("phone", "13800138000");
        shopAudit.setShopInfo(shopInfo);
        
        return shopAudit;
    }
}
