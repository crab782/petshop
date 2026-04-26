package com.petshop.erp.shop;

import com.petshop.entity.ShopQualification;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("店铺资质管理 API 测试")
class ShopQualificationApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建店铺资质 - 成功")
    void testCreateShopQualification_Success() throws Exception {
        ShopQualification qualification = createTestQualification();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/shop-qualification/create")
                .content(asJsonString(qualification)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists())
                .andExpect(jsonPath("$.data.shopName").value(ErpTestConstants.TEST_SHOP_NAME));
    }
    
    @Test
    @DisplayName("分页查询店铺资质列表 - 成功")
    void testGetShopQualificationList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-qualification/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按店铺 ID 查询资质列表 - 成功")
    void testGetShopQualificationList_ByShopId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-qualification/list")
                .param("shopId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询店铺资质详情 - 成功")
    void testGetShopQualificationDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-qualification/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新店铺资质 - 成功")
    void testUpdateShopQualification_Success() throws Exception {
        Long testId = 1L;
        ShopQualification qualification = createTestQualification();
        qualification.setId(testId);
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-qualification/update")
                .content(asJsonString(qualification)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("删除店铺资质 - 成功")
    void testDeleteShopQualification_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .delete("/api/admin/erp/shop-qualification/delete/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("批量删除店铺资质 - 成功")
    void testBatchDeleteShopQualification_Success() throws Exception {
        Long[] ids = {1L, 2L, 3L};
        
        mockMvc.perform(MockMvcRequestBuilders
                .delete("/api/admin/erp/shop-qualification/batch-delete")
                .content(asJsonString(ids)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询过期资质列表 - 成功")
    void testGetExpiredQualifications_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-qualification/expired"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询即将过期资质列表 - 成功")
    void testGetExpiringQualifications_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-qualification/expiring")
                .param("days", "30"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("上传资质附件 - 成功")
    void testUploadQualificationAttachment_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/shop-qualification/{id}/upload-attachment", testId)
                .param("file", "test-file-content"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("下载资质附件 - 成功")
    void testDownloadQualificationAttachment_Success() throws Exception {
        Long testId = 1L;
        Long attachmentId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-qualification/{id}/attachment/{attachmentId}", testId, attachmentId))
                .andExpect(status().isOk());
    }
    
    @Test
    @DisplayName("按资质类型筛选 - 成功")
    void testGetQualificationList_ByType_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-qualification/list")
                .param("qualificationType", "BUSINESS_LICENSE")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按审核状态筛选 - 成功")
    void testGetQualificationList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/shop-qualification/list")
                .param("auditStatus", "2")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("资质审核通过 - 成功")
    void testApproveQualification_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-qualification/{id}/approve", testId)
                .param("opinion", ErpTestConstants.DEFAULT_OPINION))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("资质审核拒绝 - 成功")
    void testRejectQualification_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/shop-qualification/{id}/reject", testId)
                .param("reason", ErpTestConstants.DEFAULT_REJECTION_REASON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    private ShopQualification createTestQualification() {
        ShopQualification qualification = new ShopQualification();
        qualification.setShopId(1L);
        qualification.setShopName(ErpTestConstants.TEST_SHOP_NAME);
        qualification.setQualificationType("BUSINESS_LICENSE");
        qualification.setQualificationNumber("TEST123456");
        qualification.setIssueDate(LocalDateTime.now().minusDays(30));
        qualification.setExpiryDate(LocalDateTime.now().plusDays(335));
        qualification.setAuditStatus(ErpTestConstants.AUDIT_STATUS_PENDING);
        
        Map<String, Object> attachmentInfo = new HashMap<>();
        attachmentInfo.put("fileName", "test-license.jpg");
        attachmentInfo.put("fileUrl", "/files/test-license.jpg");
        qualification.setAttachmentInfo(attachmentInfo);
        
        return qualification;
    }
}
