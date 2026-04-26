package com.petshop.service.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ServiceCategoryRequest;
import com.petshop.entity.pms.PmsServiceCategory;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceCategoryMapper;
import com.petshop.service.impl.pms.PmsServiceCategoryServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("PMS 服务分类服务测试")
class PmsServiceCategoryServiceTest {

    @Mock
    private PmsServiceCategoryMapper categoryMapper;

    @InjectMocks
    private PmsServiceCategoryServiceImpl categoryService;

    private PmsServiceCategory testCategory;
    private ServiceCategoryRequest request;

    @BeforeEach
    void setUp() {
        testCategory = new PmsServiceCategory();
        testCategory.setId(1);
        testCategory.setParentId(0);
        testCategory.setName("测试分类");
        testCategory.setCode("TEST001");
        testCategory.setDescription("测试描述");
        testCategory.setIcon("icon.png");
        testCategory.setSort(0);
        testCategory.setStatus(1);
        testCategory.setLevel(1);
        testCategory.setCreatedAt(LocalDateTime.now());
        testCategory.setUpdatedAt(LocalDateTime.now());

        request = new ServiceCategoryRequest();
        request.setCategoryName("测试分类");
        request.setCategoryCode("TEST001");
        request.setDescription("测试描述");
        request.setIcon("icon.png");
        request.setSortOrder(0);
        request.setStatus(1);
        request.setParentId(0);
    }

    @Test
    @DisplayName("创建分类 - 成功")
    void testCreate_Success() {
        when(categoryMapper.selectByCode(request.getCategoryCode())).thenReturn(null);
        when(categoryMapper.insert(any(PmsServiceCategory.class))).thenReturn(1);
        when(categoryMapper.selectById(anyInt())).thenAnswer(invocation -> {
            PmsServiceCategory category = invocation.getArgument(0);
            return new PmsServiceCategory();
        });

        PmsServiceCategory result = categoryService.create(request);

        assertNotNull(result);
        assertEquals("测试分类", result.getName());
        assertEquals(1, result.getStatus());
        assertEquals(0, result.getSort());
        verify(categoryMapper, times(1)).insert(any(PmsServiceCategory.class));
    }

    @Test
    @DisplayName("创建分类 - 分类编码已存在")
    void testCreate_DuplicateCode() {
        when(categoryMapper.selectByCode(request.getCategoryCode())).thenReturn(testCategory);

        BadRequestException exception = assertThrows(BadRequestException.class, () -> {
            categoryService.create(request);
        });

        assertEquals("分类编码已存在", exception.getMessage());
        verify(categoryMapper, never()).insert(any(PmsServiceCategory.class));
    }

    @Test
    @DisplayName("创建子分类 - 成功")
    void testCreateChildCategory_Success() {
        request.setParentId(1);
        PmsServiceCategory parentCategory = new PmsServiceCategory();
        parentCategory.setId(1);
        parentCategory.setLevel(1);

        when(categoryMapper.selectByCode(request.getCategoryCode())).thenReturn(null);
        when(categoryMapper.selectById(1)).thenReturn(parentCategory);
        when(categoryMapper.insert(any(PmsServiceCategory.class))).thenReturn(1);

        PmsServiceCategory result = categoryService.create(request);

        assertNotNull(result);
        assertEquals(2, result.getLevel());
        verify(categoryMapper, times(1)).insert(any(PmsServiceCategory.class));
    }

    @Test
    @DisplayName("更新分类 - 成功")
    void testUpdate_Success() {
        ServiceCategoryRequest updateRequest = new ServiceCategoryRequest();
        updateRequest.setCategoryName("更新后的分类");
        updateRequest.setCategoryCode("TEST001");
        updateRequest.setDescription("更新后的描述");
        updateRequest.setIcon("new-icon.png");
        updateRequest.setSortOrder(10);
        updateRequest.setStatus(0);

        when(categoryMapper.selectById(1)).thenReturn(testCategory);
        when(categoryMapper.selectByCode(updateRequest.getCategoryCode())).thenReturn(null);
        when(categoryMapper.updateById(any(PmsServiceCategory.class))).thenReturn(1);

        PmsServiceCategory result = categoryService.update(1, updateRequest);

        assertNotNull(result);
        assertEquals("更新后的分类", result.getName());
        assertEquals("更新后的描述", result.getDescription());
        verify(categoryMapper, times(1)).updateById(any(PmsServiceCategory.class));
    }

    @Test
    @DisplayName("更新分类 - 分类不存在")
    void testUpdate_NotFound() {
        when(categoryMapper.selectById(1)).thenReturn(null);

        assertThrows(ResourceNotFoundException.class, () -> {
            categoryService.update(1, request);
        });
    }

    @Test
    @DisplayName("更新分类 - 新编码已存在")
    void testUpdate_DuplicateCode() {
        ServiceCategoryRequest updateRequest = new ServiceCategoryRequest();
        updateRequest.setCategoryName("更新后的分类");
        updateRequest.setCategoryCode("NEW_CODE");

        PmsServiceCategory existingCategory = new PmsServiceCategory();
        existingCategory.setId(2);
        existingCategory.setCode("NEW_CODE");

        when(categoryMapper.selectById(1)).thenReturn(testCategory);
        when(categoryMapper.selectByCode("NEW_CODE")).thenReturn(existingCategory);

        BadRequestException exception = assertThrows(BadRequestException.class, () -> {
            categoryService.update(1, updateRequest);
        });

        assertEquals("分类编码已存在", exception.getMessage());
    }

    @Test
    @DisplayName("根据 ID 查询分类 - 成功")
    void testGetById_Success() {
        when(categoryMapper.selectById(1)).thenReturn(testCategory);

        PmsServiceCategory result = categoryService.getById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("测试分类", result.getName());
    }

    @Test
    @DisplayName("根据 ID 查询分类 - 不存在")
    void testGetById_NotFound() {
        when(categoryMapper.selectById(1)).thenReturn(null);

        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
            categoryService.getById(1);
        });

        assertEquals("分类不存在", exception.getMessage());
    }

    @Test
    @DisplayName("删除分类 - 成功")
    void testDelete_Success() {
        when(categoryMapper.selectById(1)).thenReturn(testCategory);
        when(categoryMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(0L);
        when(categoryMapper.deleteById(1)).thenReturn(1);

        assertDoesNotThrow(() -> categoryService.delete(1));
        verify(categoryMapper, times(1)).deleteById(1);
    }

    @Test
    @DisplayName("删除分类 - 分类不存在")
    void testDelete_NotFound() {
        when(categoryMapper.selectById(1)).thenReturn(null);

        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
            categoryService.delete(1);
        });

        assertEquals("分类不存在", exception.getMessage());
    }

    @Test
    @DisplayName("删除分类 - 存在子分类")
    void testDelete_HasChildCategories() {
        when(categoryMapper.selectById(1)).thenReturn(testCategory);
        when(categoryMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(5L);

        BadRequestException exception = assertThrows(BadRequestException.class, () -> {
            categoryService.delete(1);
        });

        assertEquals("该分类下存在子分类，无法删除", exception.getMessage());
        verify(categoryMapper, never()).deleteById(anyInt());
    }

    @Test
    @DisplayName("批量删除分类 - 成功")
    void testBatchDelete_Success() {
        List<Integer> ids = List.of(1, 2, 3);
        PmsServiceCategory cat1 = new PmsServiceCategory();
        cat1.setId(1);
        cat1.setName("分类 1");

        when(categoryMapper.selectById(1)).thenReturn(cat1);
        when(categoryMapper.selectById(2)).thenReturn(new PmsServiceCategory());
        when(categoryMapper.selectById(3)).thenReturn(new PmsServiceCategory());
        when(categoryMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(0L);
        when(categoryMapper.deleteById(anyInt())).thenReturn(1);

        assertDoesNotThrow(() -> categoryService.batchDelete(ids));
        verify(categoryMapper, atLeastOnce()).deleteById(anyInt());
    }

    @Test
    @DisplayName("更新分类状态 - 成功")
    void testUpdateStatus_Success() {
        when(categoryMapper.selectById(1)).thenReturn(testCategory);
        when(categoryMapper.updateById(any(PmsServiceCategory.class))).thenReturn(1);

        assertDoesNotThrow(() -> categoryService.updateStatus(1, 0));
        verify(categoryMapper, times(1)).updateById(any(PmsServiceCategory.class));
    }

    @Test
    @DisplayName("更新分类排序 - 成功")
    void testUpdateSort_Success() {
        when(categoryMapper.selectById(1)).thenReturn(testCategory);
        when(categoryMapper.updateById(any(PmsServiceCategory.class))).thenReturn(1);

        assertDoesNotThrow(() -> categoryService.updateSort(1, 100));
        verify(categoryMapper, times(1)).updateById(any(PmsServiceCategory.class));
    }

    @Test
    @DisplayName("查询启用的分类列表")
    void testListEnabledCategories() {
        List<PmsServiceCategory> categories = new ArrayList<>();
        categories.add(testCategory);
        when(categoryMapper.selectEnabledCategories()).thenReturn(categories);

        List<PmsServiceCategory> result = categoryService.listEnabledCategories();

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("测试分类", result.get(0).getName());
    }

    @Test
    @DisplayName("获取分类树形结构 - 根分类")
    void testGetTreeStructure_Root() {
        List<PmsServiceCategory> categories = new ArrayList<>();
        categories.add(testCategory);
        when(categoryMapper.selectByParentId(0)).thenReturn(categories);

        List<PmsServiceCategory> result = categoryService.getTreeStructure(null);

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(categoryMapper, times(1)).selectByParentId(0);
    }

    @Test
    @DisplayName("获取分类树形结构 - 子分类")
    void testGetTreeStructure_Child() {
        List<PmsServiceCategory> categories = new ArrayList<>();
        categories.add(testCategory);
        when(categoryMapper.selectByParentId(1)).thenReturn(categories);

        List<PmsServiceCategory> result = categoryService.getTreeStructure(1);

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(categoryMapper, times(1)).selectByParentId(1);
    }

    @Test
    @DisplayName("分页查询分类列表 - 带条件")
    void testListCategories_WithFilters() {
        Page<PmsServiceCategory> mockPage = new Page<>(1, 10);
        mockPage.add(testCategory);
        Pageable pageable = PageRequest.of(0, 10);

        when(categoryMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(mockPage);

        Page<PmsServiceCategory> result = categoryService.listCategories(0, 1, "测试", pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotal());
        verify(categoryMapper, times(1)).selectPage(any(Page.class), any(LambdaQueryWrapper.class));
    }

    @Test
    @DisplayName("分页查询分类列表 - 无条件")
    void testListCategories_NoFilters() {
        Page<PmsServiceCategory> mockPage = new Page<>(1, 10);
        mockPage.add(testCategory);
        Pageable pageable = PageRequest.of(0, 10);

        when(categoryMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(mockPage);

        Page<PmsServiceCategory> result = categoryService.listCategories(null, null, null, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotal());
    }
}
