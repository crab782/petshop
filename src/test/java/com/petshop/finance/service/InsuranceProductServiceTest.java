package com.petshop.finance.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.entity.InsuranceProduct;
import com.petshop.finance.mapper.InsuranceProductMapper;
import com.petshop.finance.service.impl.InsuranceProductServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("保险产品服务测试")
class InsuranceProductServiceTest {

    @Mock
    private InsuranceProductMapper insuranceProductMapper;

    @InjectMocks
    private InsuranceProductServiceImpl insuranceProductService;

    private InsuranceProduct testProduct;

    @BeforeEach
    void setUp() {
        testProduct = createTestProduct();
    }

    private InsuranceProduct createTestProduct() {
        InsuranceProduct product = new InsuranceProduct();
        product.setId(1);
        product.setName("宠物医疗险-基础版");
        product.setType("pet_medical");
        product.setInsuranceCompany("平安保险");
        product.setCoverageAmount(new BigDecimal("50000.00"));
        product.setPremiumRate(new BigDecimal("0.0500"));
        product.setMinPremium(new BigDecimal("100.00"));
        product.setCoveragePeriod(365);
        product.setWaitingPeriod(30);
        product.setDescription("宠物医疗保障计划");
        product.setTerms("保险条款内容");
        product.setStatus("active");
        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());
        return product;
    }

    @Test
    @DisplayName("根据ID查询保险产品 - 成功")
    void testFindById_Success() {
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);

        InsuranceProduct result = insuranceProductService.findById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("宠物医疗险-基础版", result.getName());
        assertEquals("pet_medical", result.getType());
        verify(insuranceProductMapper, times(1)).selectById(1);
    }

    @Test
    @DisplayName("根据ID查询保险产品 - 不存在")
    void testFindById_NotFound() {
        when(insuranceProductMapper.selectById(999)).thenReturn(null);

        InsuranceProduct result = insuranceProductService.findById(999);

        assertNull(result);
        verify(insuranceProductMapper, times(1)).selectById(999);
    }

    @Test
    @DisplayName("查询所有保险产品")
    void testFindAll() {
        List<InsuranceProduct> products = Arrays.asList(testProduct, createTestProduct());
        when(insuranceProductMapper.selectList(null)).thenReturn(products);

        List<InsuranceProduct> result = insuranceProductService.findAll();

        assertNotNull(result);
        assertEquals(2, result.size());
        verify(insuranceProductMapper, times(1)).selectList(null);
    }

    @Test
    @DisplayName("分页查询保险产品")
    void testFindAll_Pageable() {
        Page<InsuranceProduct> mybatisPage = new Page<>(1, 10);
        mybatisPage.setRecords(Arrays.asList(testProduct));
        mybatisPage.setTotal(1);

        when(insuranceProductMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(mybatisPage);

        Pageable pageable = PageRequest.of(0, 10);
        org.springframework.data.domain.Page<InsuranceProduct> result = insuranceProductService.findAll(pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        assertEquals(1, result.getContent().size());
    }

    @Test
    @DisplayName("根据类型查询保险产品")
    void testFindByType() {
        List<InsuranceProduct> products = Arrays.asList(testProduct);
        when(insuranceProductMapper.selectByType("pet_medical")).thenReturn(products);

        List<InsuranceProduct> result = insuranceProductService.findByType("pet_medical");

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("pet_medical", result.get(0).getType());
        verify(insuranceProductMapper, times(1)).selectByType("pet_medical");
    }

    @Test
    @DisplayName("根据状态查询保险产品")
    void testFindByStatus() {
        List<InsuranceProduct> products = Arrays.asList(testProduct);
        when(insuranceProductMapper.selectByStatus("active")).thenReturn(products);

        List<InsuranceProduct> result = insuranceProductService.findByStatus("active");

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("active", result.get(0).getStatus());
        verify(insuranceProductMapper, times(1)).selectByStatus("active");
    }

    @Test
    @DisplayName("根据保险公司查询保险产品")
    void testFindByInsuranceCompany() {
        List<InsuranceProduct> products = Arrays.asList(testProduct);
        when(insuranceProductMapper.selectByInsuranceCompany("平安保险")).thenReturn(products);

        List<InsuranceProduct> result = insuranceProductService.findByInsuranceCompany("平安保险");

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("平安保险", result.get(0).getInsuranceCompany());
        verify(insuranceProductMapper, times(1)).selectByInsuranceCompany("平安保险");
    }

    @Test
    @DisplayName("根据类型和状态查询保险产品")
    void testFindByTypeAndStatus() {
        List<InsuranceProduct> products = Arrays.asList(testProduct);
        when(insuranceProductMapper.selectByTypeAndStatus("pet_medical", "active")).thenReturn(products);

        List<InsuranceProduct> result = insuranceProductService.findByTypeAndStatus("pet_medical", "active");

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(insuranceProductMapper, times(1)).selectByTypeAndStatus("pet_medical", "active");
    }

    @Test
    @DisplayName("创建保险产品")
    void testCreate() {
        InsuranceProduct newProduct = createTestProduct();
        newProduct.setId(null);
        when(insuranceProductMapper.insert(any(InsuranceProduct.class))).thenAnswer(invocation -> {
            InsuranceProduct p = invocation.getArgument(0);
            p.setId(1);
            return 1;
        });

        InsuranceProduct result = insuranceProductService.create(newProduct);

        assertNotNull(result);
        assertEquals("active", result.getStatus());
        verify(insuranceProductMapper, times(1)).insert(any(InsuranceProduct.class));
    }

    @Test
    @DisplayName("更新保险产品 - 成功")
    void testUpdate_Success() {
        InsuranceProduct updateProduct = createTestProduct();
        updateProduct.setName("更新后的产品名称");

        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);
        when(insuranceProductMapper.updateById(any(InsuranceProduct.class))).thenReturn(1);

        InsuranceProduct result = insuranceProductService.update(updateProduct);

        assertNotNull(result);
        assertEquals("更新后的产品名称", result.getName());
        verify(insuranceProductMapper, times(1)).updateById(any(InsuranceProduct.class));
    }

    @Test
    @DisplayName("更新保险产品 - 产品不存在")
    void testUpdate_NotFound() {
        InsuranceProduct updateProduct = createTestProduct();
        updateProduct.setId(999);

        when(insuranceProductMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> insuranceProductService.update(updateProduct));
        verify(insuranceProductMapper, never()).updateById(any(InsuranceProduct.class));
    }

    @Test
    @DisplayName("删除保险产品 - 成功")
    void testDelete_Success() {
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);
        when(insuranceProductMapper.deleteById(1)).thenReturn(1);

        assertDoesNotThrow(() -> insuranceProductService.delete(1));
        verify(insuranceProductMapper, times(1)).deleteById(1);
    }

    @Test
    @DisplayName("删除保险产品 - 产品不存在")
    void testDelete_NotFound() {
        when(insuranceProductMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> insuranceProductService.delete(999));
        verify(insuranceProductMapper, never()).deleteById(any());
    }

    @Test
    @DisplayName("启用保险产品")
    void testEnableProduct() {
        testProduct.setStatus("inactive");
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);
        when(insuranceProductMapper.updateById(any(InsuranceProduct.class))).thenReturn(1);

        InsuranceProduct result = insuranceProductService.enableProduct(1);

        assertNotNull(result);
        assertEquals("active", result.getStatus());
        verify(insuranceProductMapper, times(1)).updateById(any(InsuranceProduct.class));
    }

    @Test
    @DisplayName("禁用保险产品")
    void testDisableProduct() {
        testProduct.setStatus("active");
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);
        when(insuranceProductMapper.updateById(any(InsuranceProduct.class))).thenReturn(1);

        InsuranceProduct result = insuranceProductService.disableProduct(1);

        assertNotNull(result);
        assertEquals("inactive", result.getStatus());
        verify(insuranceProductMapper, times(1)).updateById(any(InsuranceProduct.class));
    }

    @Test
    @DisplayName("搜索保险产品 - 按名称")
    void testSearchProducts_ByName() {
        Page<InsuranceProduct> mybatisPage = new Page<>(1, 10);
        mybatisPage.setRecords(Arrays.asList(testProduct));
        mybatisPage.setTotal(1);

        when(insuranceProductMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(mybatisPage);

        Pageable pageable = PageRequest.of(0, 10);
        org.springframework.data.domain.Page<InsuranceProduct> result = 
                insuranceProductService.searchProducts("宠物", null, null, null, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }

    @Test
    @DisplayName("搜索保险产品 - 多条件")
    void testSearchProducts_MultipleConditions() {
        Page<InsuranceProduct> mybatisPage = new Page<>(1, 10);
        mybatisPage.setRecords(Arrays.asList(testProduct));
        mybatisPage.setTotal(1);

        when(insuranceProductMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(mybatisPage);

        Pageable pageable = PageRequest.of(0, 10);
        org.springframework.data.domain.Page<InsuranceProduct> result = 
                insuranceProductService.searchProducts("宠物", "pet_medical", "active", "平安保险", pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }

    @Test
    @DisplayName("统计指定状态的保险产品数量")
    void testCountByStatus() {
        when(insuranceProductMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(5L);

        long result = insuranceProductService.countByStatus("active");

        assertEquals(5L, result);
        verify(insuranceProductMapper, times(1)).selectCount(any(LambdaQueryWrapper.class));
    }

    @Test
    @DisplayName("启用不存在的产品 - 抛出异常")
    void testEnableProduct_NotFound() {
        when(insuranceProductMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> insuranceProductService.enableProduct(999));
        verify(insuranceProductMapper, never()).updateById(any());
    }

    @Test
    @DisplayName("禁用不存在的产品 - 抛出异常")
    void testDisableProduct_NotFound() {
        when(insuranceProductMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> insuranceProductService.disableProduct(999));
        verify(insuranceProductMapper, never()).updateById(any());
    }
}
