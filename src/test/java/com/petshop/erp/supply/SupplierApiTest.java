package com.petshop.erp.supply;

import com.petshop.entity.Supplier;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("供应商管理 API 测试")
class SupplierApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建供应商 - 成功")
    void testCreateSupplier_Success() throws Exception {
        Supplier supplier = createTestSupplier();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/supplier/create")
                .content(asJsonString(supplier)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists())
                .andExpect(jsonPath("$.data.supplierName").value("测试供应商"));
    }
    
    @Test
    @DisplayName("分页查询供应商列表 - 成功")
    void testGetSupplierList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/supplier/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按关键字搜索供应商 - 成功")
    void testGetSupplierList_WithKeyword_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/supplier/list")
                .param("keyword", ErpTestConstants.DEFAULT_KEYWORD)
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按供应商等级筛选 - 成功")
    void testGetSupplierList_ByLevel_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/supplier/list")
                .param("level", "A")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询供应商详情 - 成功")
    void testGetSupplierDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/supplier/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新供应商信息 - 成功")
    void testUpdateSupplier_Success() throws Exception {
        Long testId = 1L;
        Supplier supplier = createTestSupplier();
        supplier.setId(testId);
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/supplier/update")
                .content(asJsonString(supplier)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("删除供应商 - 成功")
    void testDeleteSupplier_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .delete("/api/admin/erp/supplier/delete/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("启用供应商 - 成功")
    void testEnableSupplier_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/supplier/{id}/enable", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("禁用供应商 - 成功")
    void testDisableSupplier_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/supplier/{id}/disable", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询供应商评估记录 - 成功")
    void testGetSupplierEvaluation_Success() throws Exception {
        Long supplierId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/supplier/{supplierId}/evaluation", supplierId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("执行供应商评估 - 成功")
    void testEvaluateSupplier_Success() throws Exception {
        Long supplierId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/supplier/{supplierId}/evaluate", supplierId)
                .param("score", "90")
                .param("level", "A")
                .param("evaluator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询合格供应商列表 - 成功")
    void testGetQualifiedSuppliers_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/supplier/qualified"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计供应商等级分布 - 成功")
    void testGetSupplierLevelStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/supplier/statistics/level"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询供应商合作历史 - 成功")
    void testGetSupplierCooperationHistory_Success() throws Exception {
        Long supplierId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/supplier/{supplierId}/history", supplierId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    private Supplier createTestSupplier() {
        Supplier supplier = new Supplier();
        supplier.setSupplierCode("SUP001");
        supplier.setSupplierName("测试供应商");
        supplier.setContactPerson("张三");
        supplier.setContactPhone("13800138000");
        supplier.setAddress("测试地址");
        supplier.setLevel("A");
        supplier.setStatus(1);
        supplier.setCreateTime(LocalDateTime.now());
        
        return supplier;
    }
}
