package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Product;
import com.petshop.mapper.ProductMapper;
import com.petshop.service.impl.ProductExpiryServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("商品效期管理测试")
class ProductExpiryServiceTest {

    @Mock
    private ProductMapper productMapper;

    @InjectMocks
    private ProductExpiryServiceImpl productExpiryService;

    private Product testProduct;

    @BeforeEach
    void setUp() {
        testProduct = new Product();
        testProduct.setId(1);
        testProduct.setMerchantId(1);
        testProduct.setName("测试商品");
        testProduct.setPrice(new BigDecimal("99.99"));
        testProduct.setStock(100);
        testProduct.setStatus("enabled");
        testProduct.setIsNearExpiry(false);
    }

    @Test
    @DisplayName("检查临期商品 - 成功标记为临期")
    void testCheckAndUpdateNearExpiry_NearExpiry() {
        LocalDate expiryDate = LocalDate.now().plusDays(90);
        when(productMapper.updateById(any(Product.class))).thenReturn(1);

        boolean result = productExpiryService.checkAndUpdateNearExpiry(testProduct, expiryDate);

        assertTrue(result);
        assertTrue(testProduct.getIsNearExpiry());
        verify(productMapper, times(1)).updateById(testProduct);
    }

    @Test
    @DisplayName("检查非临期商品 - 不标记")
    void testCheckAndUpdateNearExpiry_NotNearExpiry() {
        LocalDate expiryDate = LocalDate.now().plusDays(300);
        when(productMapper.updateById(any(Product.class))).thenReturn(1);

        boolean result = productExpiryService.checkAndUpdateNearExpiry(testProduct, expiryDate);

        assertFalse(result);
        assertFalse(testProduct.getIsNearExpiry());
        verify(productMapper, times(1)).updateById(testProduct);
    }

    @Test
    @DisplayName("检查已过期商品 - 不标记为临期")
    void testCheckAndUpdateNearExpiry_Expired() {
        LocalDate expiryDate = LocalDate.now().minusDays(1);
        when(productMapper.updateById(any(Product.class))).thenReturn(1);

        boolean result = productExpiryService.checkAndUpdateNearExpiry(testProduct, expiryDate);

        assertFalse(result);
        assertFalse(testProduct.getIsNearExpiry());
    }

    @Test
    @DisplayName("检查无保质期商品 - 不标记")
    void testCheckAndUpdateNearExpiry_NullExpiryDate() {
        boolean result = productExpiryService.checkAndUpdateNearExpiry(testProduct, null);

        assertFalse(result);
        assertFalse(testProduct.getIsNearExpiry());
        verify(productMapper, times(1)).updateById(testProduct);
    }

    @Test
    @DisplayName("获取商家临期商品列表")
    void testGetNearExpiryProducts() {
        List<Product> products = Arrays.asList(testProduct);
        when(productMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(products);

        List<Product> result = productExpiryService.getNearExpiryProducts(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("获取所有临期商品")
    void testGetAllNearExpiryProducts() {
        List<Product> products = Arrays.asList(testProduct);
        when(productMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(products);

        List<Product> result = productExpiryService.getAllNearExpiryProducts();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("检查商品是否过期 - 已过期")
    void testIsExpired_Expired() {
        testProduct.setExpiryDate(LocalDate.now().minusDays(1));
        when(productMapper.selectById(1)).thenReturn(testProduct);

        boolean result = productExpiryService.isExpired(1);

        assertTrue(result);
    }

    @Test
    @DisplayName("检查商品是否过期 - 未过期")
    void testIsExpired_NotExpired() {
        testProduct.setExpiryDate(LocalDate.now().plusDays(1));
        when(productMapper.selectById(1)).thenReturn(testProduct);

        boolean result = productExpiryService.isExpired(1);

        assertFalse(result);
    }

    @Test
    @DisplayName("检查商品是否过期 - 商品不存在")
    void testIsExpired_ProductNotFound() {
        when(productMapper.selectById(1)).thenReturn(null);

        boolean result = productExpiryService.isExpired(1);

        assertFalse(result);
    }

    @Test
    @DisplayName("获取即将过期商品 - 指定天数内")
    void testGetExpiringSoonProducts() {
        Product product1 = new Product();
        product1.setExpiryDate(LocalDate.now().plusDays(10));
        product1.setStatus("enabled");

        Product product2 = new Product();
        product2.setExpiryDate(LocalDate.now().plusDays(50));
        product2.setStatus("enabled");

        List<Product> allProducts = Arrays.asList(product1, product2);
        when(productMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(allProducts);

        List<Product> result = productExpiryService.getExpiringSoonProducts(30);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(10, result.get(0).getExpiryDate().toEpochDay() - LocalDate.now().toEpochDay());
    }

    @Test
    @DisplayName("批量更新临期状态")
    void testBatchUpdateNearExpiryStatus() {
        Product product1 = new Product();
        product1.setExpiryDate(LocalDate.now().plusDays(90));
        product1.setIsNearExpiry(false);
        product1.setStatus("enabled");

        Product product2 = new Product();
        product2.setExpiryDate(LocalDate.now().plusDays(300));
        product2.setIsNearExpiry(false);
        product2.setStatus("enabled");

        List<Product> products = Arrays.asList(product1, product2);
        when(productMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(products);
        when(productMapper.updateById(any(Product.class))).thenReturn(1);

        productExpiryService.batchUpdateNearExpiryStatus();

        verify(productMapper, atLeastOnce()).updateById(any(Product.class));
    }
}
