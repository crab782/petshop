package com.petshop.controller.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.Category;
import com.petshop.service.AdminCategoryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("AdminCategoryController 单元测试")
class AdminCategoryControllerTest {

    @Mock
    private AdminCategoryService adminCategoryService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        AdminCategoryController controller = new AdminCategoryController(adminCategoryService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(new ObjectMapper()))
                .build();
    }

    private Category sampleCategory() {
        Category category = new Category();
        category.setId(10);
        category.setName("洗护");
        category.setCode("GROOMING");
        category.setLevel(1);
        category.setEnabled(true);
        return category;
    }

    @Nested
    @DisplayName("列表与树接口")
    class ListAndTreeTests {

        @Test
        @DisplayName("列表返回统一信封与分类数组")
        void listReturnsEnvelopeAndArray() throws Exception {
            // Arrange
            when(adminCategoryService.getAllCategories(null, null, null))
                    .thenReturn(List.of(sampleCategory()));

            // Act & Assert
            mockMvc.perform(get("/api/admin/categories"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data[0].id").value(10))
                    .andExpect(jsonPath("$.data[0].name").value("洗护"));
        }

        @Test
        @DisplayName("列表把过滤参数传给服务层")
        void listPassesFiltersToService() throws Exception {
            // Arrange
            when(adminCategoryService.getAllCategories(true, 1, null)).thenReturn(List.of());

            // Act & Assert
            mockMvc.perform(get("/api/admin/categories").param("enabled", "true").param("level", "1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isEmpty());
            verify(adminCategoryService).getAllCategories(true, 1, null);
        }
    }

    @Nested
    @DisplayName("创建接口")
    class CreateTests {

        @Test
        @DisplayName("创建成功返回 201 与分类数据")
        void createReturnsCreated() throws Exception {
            // Arrange
            when(adminCategoryService.createCategory(any())).thenReturn(sampleCategory());

            // Act & Assert
            mockMvc.perform(post("/api/admin/categories")
                            .contentType("application/json")
                            .content("{\"name\":\"洗护\",\"code\":\"GROOMING\",\"level\":1}"))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("分类创建成功"))
                    .andExpect(jsonPath("$.data.id").value(10));
        }

        @Test
        @DisplayName("服务层抛出重复编码异常时向上传播")
        void createPropagatesDuplicateCode() {
            // Arrange
            when(adminCategoryService.createCategory(any()))
                    .thenThrow(new RuntimeException("分类代码已存在"));

            // Act & Assert
            assertThatThrownBy(() -> mockMvc.perform(post("/api/admin/categories")
                    .contentType("application/json")
                    .content("{\"name\":\"洗护\",\"code\":\"GROOMING\",\"level\":1}")))
                    .hasRootCauseMessage("分类代码已存在");
        }
    }

    @Nested
    @DisplayName("更新与规则接口")
    class UpdateAndRulesTests {

        @Test
        @DisplayName("更新不存在的分类返回 404 与中文消息")
        void updateMissingReturns404() throws Exception {
            // Arrange
            when(adminCategoryService.findById(999)).thenReturn(null);

            // Act & Assert
            mockMvc.perform(put("/api/admin/categories/999")
                            .contentType("application/json")
                            .content("{\"name\":\"新名字\"}"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.code").value(404))
                    .andExpect(jsonPath("$.message").value("分类不存在"));
        }

        @Test
        @DisplayName("更新已存在的分类返回更新结果")
        void updateExistingReturnsUpdated() throws Exception {
            // Arrange
            when(adminCategoryService.findById(10)).thenReturn(sampleCategory());
            Category updated = sampleCategory();
            updated.setName("新名字");
            when(adminCategoryService.updateCategory(eq(10), any())).thenReturn(updated);

            // Act & Assert
            mockMvc.perform(put("/api/admin/categories/10")
                            .contentType("application/json")
                            .content("{\"name\":\"新名字\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("分类更新成功"))
                    .andExpect(jsonPath("$.data.name").value("新名字"));
        }

        @Test
        @DisplayName("规则请求缺少 specialRules 返回 400")
        void rulesMissingFieldReturns400() throws Exception {
            // Act & Assert
            mockMvc.perform(put("/api/admin/categories/10/rules")
                            .contentType("application/json")
                            .content("{}"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400))
                    .andExpect(jsonPath("$.message").value("特殊规则不能为空"));
        }
    }

    @Nested
    @DisplayName("删除接口")
    class DeleteTests {

        @Test
        @DisplayName("删除成功返回成功信封")
        void deleteReturnsSuccess() throws Exception {
            // Act & Assert
            mockMvc.perform(delete("/api/admin/categories/10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("分类删除成功"));
            verify(adminCategoryService).deleteCategory(10);
        }

        @Test
        @DisplayName("删除含子分类的父分类返回 400")
        void deleteWithChildrenReturns400() throws Exception {
            // Arrange
            org.mockito.Mockito.doThrow(new RuntimeException("该分类下存在子分类，无法删除"))
                    .when(adminCategoryService).deleteCategory(10);

            // Act & Assert
            mockMvc.perform(delete("/api/admin/categories/10"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400))
                    .andExpect(jsonPath("$.message").value("该分类下存在子分类，无法删除"));
        }
    }
}
