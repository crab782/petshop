package com.petshop.erp.product;

import com.petshop.entity.ProductCategory;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("商品分类管理 API 测试")
class ProductCategoryApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建商品分类 - 成功")
    void testCreateProductCategory_Success() throws Exception {
        ProductCategory category = createTestCategory();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/product-category/create")
                .content(asJsonString(category)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists())
                .andExpect(jsonPath("$.data.categoryName").value("测试分类"));
    }
    
    @Test
    @DisplayName("分页查询商品分类列表 - 成功")
    void testGetProductCategoryList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-category/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("查询商品分类详情 - 成功")
    void testGetProductCategoryDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-category/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新商品分类 - 成功")
    void testUpdateProductCategory_Success() throws Exception {
        Long testId = 1L;
        ProductCategory category = createTestCategory();
        category.setId(testId);
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-category/update")
                .content(asJsonString(category)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("删除商品分类 - 成功")
    void testDeleteProductCategory_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .delete("/api/admin/erp/product-category/delete/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询所有启用状态的分类 - 成功")
    void testGetEnabledCategories_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-category/enabled"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("按父级 ID 查询子分类 - 成功")
    void testGetChildCategories_Success() throws Exception {
        Long parentId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-category/parent/{parentId}/children", parentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询分类树形结构 - 成功")
    void testGetCategoryTree_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-category/tree"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("更新分类排序 - 成功")
    void testUpdateCategorySort_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-category/{id}/sort", testId)
                .param("sortOrder", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("批量删除商品分类 - 成功")
    void testBatchDeleteCategories_Success() throws Exception {
        Long[] ids = {1L, 2L, 3L};
        
        mockMvc.perform(MockMvcRequestBuilders
                .delete("/api/admin/erp/product-category/batch-delete")
                .content(asJsonString(ids)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询分类下的商品数量 - 成功")
    void testGetCategoryProductCount_Success() throws Exception {
        Long categoryId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-category/{categoryId}/product-count", categoryId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("移动商品分类 - 成功")
    void testMoveCategory_Success() throws Exception {
        Long categoryId = 1L;
        Long newParentId = 2L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/product-category/{categoryId}/move", categoryId)
                .param("newParentId", String.valueOf(newParentId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询分类统计信息 - 成功")
    void testGetCategoryStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-category/statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("按分类层级筛选 - 成功")
    void testGetCategoriesByLevel_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/product-category/list")
                .param("level", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    private ProductCategory createTestCategory() {
        ProductCategory category = new ProductCategory();
        category.setCategoryCode("TEST_CAT");
        category.setCategoryName("测试分类");
        category.setParentId(0L);
        category.setLevel(1);
        category.setSortOrder(1);
        category.setIcon("/icons/test.png");
        category.setStatus(1);
        category.setDescription("测试分类描述");
        category.setCreateTime(LocalDateTime.now());
        
        return category;
    }
}
