package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Category;
import com.petshop.mapper.CategoryMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("分类服务测试")
class CategoryServiceTest {

    @Mock
    private CategoryMapper categoryMapper;

    @InjectMocks
    private CategoryService categoryService;

    private Category testCategory;

    @BeforeEach
    void setUp() {
        testCategory = new Category();
        testCategory.setId(1);
        testCategory.setMerchantId(1);
        testCategory.setName("测试分类");
        testCategory.setCode("TEST001");
        testCategory.setDescription("测试描述");
        testCategory.setSort(0);
        testCategory.setStatus("enabled");
        testCategory.setProductCount(0);
        testCategory.setCreatedAt(LocalDateTime.now());
        testCategory.setUpdatedAt(LocalDateTime.now());
    }

    @Test
    @DisplayName("创建分类 - 成功")
    void testCreate_Success() {
        when(categoryMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(null);
        when(categoryMapper.insert(any(Category.class))).thenReturn(1);

        Category result = categoryService.create(testCategory);

        assertNotNull(result);
        assertEquals("测试分类", result.getName());
        assertEquals("enabled", result.getStatus());
        assertEquals(0, result.getSort());
        assertEquals(0, result.getProductCount());
        verify(categoryMapper, times(1)).insert(any(Category.class));
    }

    @Test
    @DisplayName("创建分类 - 名称重复")
    void testCreate_DuplicateName() {
        when(categoryMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testCategory);

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            categoryService.create(testCategory);
        });

        assertEquals("分类名称已存在", exception.getMessage());
        verify(categoryMapper, never()).insert(any(Category.class));
    }

    @Test
    @DisplayName("更新分类 - 成功")
    void testUpdate_Success() {
        when(categoryMapper.selectById(1)).thenReturn(testCategory);
        when(categoryMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(null);
        when(categoryMapper.updateById(any(Category.class))).thenReturn(1);

        Category updateCategory = new Category();
        updateCategory.setId(1);
        updateCategory.setMerchantId(1);
        updateCategory.setName("更新后的分类");
        updateCategory.setDescription("更新后的描述");

        Category result = categoryService.update(updateCategory);

        assertNotNull(result);
        assertEquals("更新后的分类", result.getName());
        assertEquals("更新后的描述", result.getDescription());
        verify(categoryMapper, times(1)).updateById(any(Category.class));
    }

    @Test
    @DisplayName("更新分类 - 分类不存在")
    void testUpdate_NotFound() {
        when(categoryMapper.selectById(1)).thenReturn(null);

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            Category updateCategory = new Category();
            updateCategory.setId(1);
            categoryService.update(updateCategory);
        });

        assertEquals("分类不存在", exception.getMessage());
    }

    @Test
    @DisplayName("根据 ID 查询分类 - 成功")
    void testFindById_Success() {
        when(categoryMapper.selectById(1)).thenReturn(testCategory);

        Category result = categoryService.findById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("测试分类", result.getName());
    }

    @Test
    @DisplayName("根据商家 ID 查询分类列表")
    void testFindByMerchantId() {
        List<Category> categories = Arrays.asList(testCategory, new Category());
        when(categoryMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(categories);

        List<Category> result = categoryService.findByMerchantId(1);

        assertNotNull(result);
        assertEquals(2, result.size());
    }

    @Test
    @DisplayName("删除分类 - 成功")
    void testDelete_Success() {
        when(categoryMapper.selectById(1)).thenReturn(testCategory);
        doNothing().when(categoryMapper).deleteById(1);

        assertDoesNotThrow(() -> categoryService.delete(1));
        verify(categoryMapper, times(1)).deleteById(1);
    }

    @Test
    @DisplayName("删除分类 - 分类不存在")
    void testDelete_NotFound() {
        when(categoryMapper.selectById(1)).thenReturn(null);

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            categoryService.delete(1);
        });

        assertEquals("分类不存在", exception.getMessage());
    }

    @Test
    @DisplayName("删除分类 - 分类下有商品")
    void testDelete_HasProducts() {
        testCategory.setProductCount(5);
        when(categoryMapper.selectById(1)).thenReturn(testCategory);

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            categoryService.delete(1);
        });

        assertEquals("该分类下存在商品，无法删除", exception.getMessage());
        verify(categoryMapper, never()).deleteById(anyInt());
    }

    @Test
    @DisplayName("切换分类状态 - 成功")
    void testToggleStatus_Success() {
        when(categoryMapper.selectById(1)).thenReturn(testCategory);
        when(categoryMapper.updateById(any(Category.class))).thenReturn(1);

        Category result = categoryService.toggleStatus(1);

        assertNotNull(result);
        assertEquals("disabled", result.getStatus());
        verify(categoryMapper, times(1)).updateById(any(Category.class));
    }

    @Test
    @DisplayName("批量删除分类 - 成功")
    void testBatchDelete_Success() {
        List<Integer> ids = Arrays.asList(1, 2, 3);
        Category cat1 = new Category();
        cat1.setId(1);
        cat1.setName("分类 1");
        cat1.setProductCount(0);

        when(categoryMapper.selectById(1)).thenReturn(cat1);
        when(categoryMapper.selectById(2)).thenReturn(new Category());
        when(categoryMapper.selectById(3)).thenReturn(new Category());
        doNothing().when(categoryMapper).deleteById(anyInt());

        assertDoesNotThrow(() -> categoryService.batchDelete(ids));
        verify(categoryMapper, times(3)).deleteById(anyInt());
    }

    @Test
    @DisplayName("批量启用分类 - 成功")
    void testBatchEnable_Success() {
        List<Integer> ids = Arrays.asList(1, 2, 3);
        when(categoryMapper.selectById(anyInt())).thenReturn(new Category());
        when(categoryMapper.updateById(any(Category.class))).thenReturn(1);

        int result = categoryService.batchEnable(ids);

        assertEquals(3, result);
        verify(categoryMapper, times(3)).updateById(any(Category.class));
    }

    @Test
    @DisplayName("批量禁用分类 - 成功")
    void testBatchDisable_Success() {
        List<Integer> ids = Arrays.asList(1, 2, 3);
        when(categoryMapper.selectById(anyInt())).thenReturn(new Category());
        when(categoryMapper.updateById(any(Category.class))).thenReturn(1);

        int result = categoryService.batchDisable(ids);

        assertEquals(3, result);
        verify(categoryMapper, times(3)).updateById(any(Category.class));
    }

    @Test
    @DisplayName("增加分类商品数量")
    void testIncrementProductCount() {
        doNothing().when(categoryMapper).incrementProductCount(1);

        categoryService.incrementProductCount(1);

        verify(categoryMapper, times(1)).incrementProductCount(1);
    }

    @Test
    @DisplayName("减少分类商品数量")
    void testDecrementProductCount() {
        doNothing().when(categoryMapper).decrementProductCount(1);

        categoryService.decrementProductCount(1);

        verify(categoryMapper, times(1)).decrementProductCount(1);
    }

    @Test
    @DisplayName("统计分类数量")
    void testCountByMerchantIdAndStatus() {
        when(categoryMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(10L);

        long result = categoryService.countByMerchantIdAndStatus(1, "enabled");

        assertEquals(10, result);
    }
}
