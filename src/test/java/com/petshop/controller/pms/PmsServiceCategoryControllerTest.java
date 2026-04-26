package com.petshop.controller.pms;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.controller.api.pms.PmsServiceCategoryController;
import com.petshop.dto.pms.ServiceCategoryDTO;
import com.petshop.dto.pms.ServiceCategoryRequest;
import com.petshop.service.pms.PmsServiceCategoryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.doNothing;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(PmsServiceCategoryController.class)
@DisplayName("PMS 服务分类 Controller 测试")
class PmsServiceCategoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private PmsServiceCategoryService categoryService;

    private ServiceCategoryDTO testCategoryDTO;
    private ServiceCategoryRequest request;

    @BeforeEach
    void setUp() {
        testCategoryDTO = new ServiceCategoryDTO();
        testCategoryDTO.setId(1L);
        testCategoryDTO.setName("测试分类");
        testCategoryDTO.setCode("TEST001");
        testCategoryDTO.setDescription("测试描述");
        testCategoryDTO.setLevel(1);
        testCategoryDTO.setSortOrder(0);
        testCategoryDTO.setStatus(1);

        request = new ServiceCategoryRequest();
        request.setCategoryName("测试分类");
        request.setCategoryCode("TEST001");
        request.setDescription("测试描述");
        request.setSortOrder(0);
        request.setStatus(1);
    }

    @Test
    @DisplayName("获取分类列表 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:category:list"})
    void testGetCategoryList_Success() throws Exception {
        List<ServiceCategoryDTO> categories = new ArrayList<>();
        categories.add(testCategoryDTO);
        given(categoryService.listEnabledCategories()).willReturn(categories);

        mockMvc.perform(get("/api/admin/pms/service/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("创建分类 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:category:create"})
    void testCreateCategory_Success() throws Exception {
        given(categoryService.create(any(ServiceCategoryRequest.class))).willReturn(new ServiceCategoryDTO());

        mockMvc.perform(post("/api/admin/pms/service/categories")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建分类 - 验证失败")
    @WithMockUser(authorities = {"admin:pms:service:category:create"})
    void testCreateCategory_ValidationFailed() throws Exception {
        ServiceCategoryRequest invalidRequest = new ServiceCategoryRequest();
        invalidRequest.setCategoryName("");

        mockMvc.perform(post("/api/admin/pms/service/categories")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("更新分类 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:category:update"})
    void testUpdateCategory_Success() throws Exception {
        given(categoryService.update(anyInt(), any(ServiceCategoryRequest.class))).willReturn(new ServiceCategoryDTO());

        mockMvc.perform(put("/api/admin/pms/service/categories/1")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("删除分类 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:category:delete"})
    void testDeleteCategory_Success() throws Exception {
        doNothing().when(categoryService).delete(anyInt());

        mockMvc.perform(delete("/api/admin/pms/service/categories/1")
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("分类排序 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:category:sort"})
    void testSortCategories_Success() throws Exception {
        List<Long> categoryIds = List.of(1L, 2L, 3L);

        mockMvc.perform(put("/api/admin/pms/service/categories/sort")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(categoryIds)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取分类列表 - 无权限")
    void testGetCategoryList_NoAuthority() throws Exception {
        mockMvc.perform(get("/api/admin/pms/service/categories"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("创建分类 - 无权限")
    void testCreateCategory_NoAuthority() throws Exception {
        mockMvc.perform(post("/api/admin/pms/service/categories")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }
}
