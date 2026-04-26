package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Product;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.ProductOrderItem;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.ProductOrderItemMapper;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.service.impl.PurchaseLimitServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("限购逻辑测试")
class PurchaseLimitServiceTest {

    @Mock
    private ProductOrderMapper productOrderMapper;

    @Mock
    private ProductMapper productMapper;

    @Mock
    private ProductOrderItemMapper productOrderItemMapper;

    @InjectMocks
    private PurchaseLimitServiceImpl purchaseLimitService;

    private Product testProduct;
    private ProductOrder testOrder;
    private ProductOrderItem testOrderItem;

    @BeforeEach
    void setUp() {
        testProduct = new Product();
        testProduct.setId(1);
        testProduct.setMerchantId(1);
        testProduct.setName("测试商品");
        testProduct.setPrice(new BigDecimal("99.99"));
        testProduct.setStock(100);
        testProduct.setStatus("enabled");

        testOrder = new ProductOrder();
        testOrder.setId(1);
        testOrder.setUserId(1);
        testOrder.setMerchantId(1);
        testOrder.setTotalPrice(new BigDecimal("99.99"));
        testOrder.setStatus("completed");

        testOrderItem = new ProductOrderItem();
        testOrderItem.setId(1);
        testOrderItem.setOrderId(1);
        testOrderItem.setProductId(1);
        testOrderItem.setQuantity(2);
        testOrderItem.setPrice(new BigDecimal("99.99"));
    }

    @Test
    @DisplayName("检查限购 - 未超过限购数量")
    void testCheckPurchaseLimit_Success() {
        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(testOrder));
        when(productOrderItemMapper.selectByOrderIds(anyList()))
            .thenReturn(Arrays.asList(testOrderItem));

        boolean result = purchaseLimitService.checkPurchaseLimit(1, 1, 1, 5);

        assertTrue(result);
    }

    @Test
    @DisplayName("检查限购 - 超过限购数量")
    void testCheckPurchaseLimit_ExceedLimit() {
        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(testOrder));
        when(productOrderItemMapper.selectByOrderIds(anyList()))
            .thenReturn(Arrays.asList(testOrderItem));

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            purchaseLimitService.checkPurchaseLimit(1, 1, 4, 5);
        });

        assertTrue(exception.getMessage().contains("限购"));
    }

    @Test
    @DisplayName("检查限购 - 无限购限制")
    void testCheckPurchaseLimit_NoLimit() {
        boolean result = purchaseLimitService.checkPurchaseLimit(1, 1, 100, null);

        assertTrue(result);
    }

    @Test
    @DisplayName("检查限购 - 限购数量为 0")
    void testCheckPurchaseLimit_ZeroLimit() {
        boolean result = purchaseLimitService.checkPurchaseLimit(1, 1, 1, 0);

        assertTrue(result);
    }

    @Test
    @DisplayName("获取用户已购买数量 - 有订单")
    void testGetUserPurchasedQuantity_WithOrders() {
        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(testOrder));
        when(productOrderItemMapper.selectByOrderIds(anyList()))
            .thenReturn(Arrays.asList(testOrderItem));

        int result = purchaseLimitService.getUserPurchasedQuantity(1, 1);

        assertEquals(2, result);
    }

    @Test
    @DisplayName("获取用户已购买数量 - 无订单")
    void testGetUserPurchasedQuantity_NoOrders() {
        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(List.of());

        int result = purchaseLimitService.getUserPurchasedQuantity(1, 1);

        assertEquals(0, result);
    }

    @Test
    @DisplayName("获取用户已购买数量 - 订单中无该商品")
    void testGetUserPurchasedQuantity_NoSuchProduct() {
        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(testOrder));
        
        ProductOrderItem otherItem = new ProductOrderItem();
        otherItem.setId(2);
        otherItem.setOrderId(1);
        otherItem.setProductId(999);
        otherItem.setQuantity(5);
        
        when(productOrderItemMapper.selectByOrderIds(anyList()))
            .thenReturn(Arrays.asList(otherItem));

        int result = purchaseLimitService.getUserPurchasedQuantity(1, 1);

        assertEquals(0, result);
    }

    @Test
    @DisplayName("获取用户已购买某商品的订单列表")
    void testGetUserProductOrders() {
        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(testOrder));

        List<ProductOrder> result = purchaseLimitService.getUserProductOrders(1, 1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("获取可购买数量 - 正常情况")
    void testGetAvailableQuantity_Normal() {
        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(testOrder));
        when(productOrderItemMapper.selectByOrderIds(anyList()))
            .thenReturn(Arrays.asList(testOrderItem));

        int result = purchaseLimitService.getAvailableQuantity(1, 1, 5);

        assertEquals(3, result);
    }

    @Test
    @DisplayName("获取可购买数量 - 已达到限购")
    void testGetAvailableQuantity_LimitReached() {
        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(testOrder));
        when(productOrderItemMapper.selectByOrderIds(anyList()))
            .thenReturn(Arrays.asList(testOrderItem));

        int result = purchaseLimitService.getAvailableQuantity(1, 1, 2);

        assertEquals(0, result);
    }

    @Test
    @DisplayName("获取可购买数量 - 无限购")
    void testGetAvailableQuantity_NoLimit() {
        int result = purchaseLimitService.getAvailableQuantity(1, 1, null);

        assertEquals(Integer.MAX_VALUE, result);
    }

    @Test
    @DisplayName("检查区域限售 - 支持配送")
    void testCheckRegionRestriction_Shippable() {
        testProduct.setRestrictedRegions("西藏自治区，新疆维吾尔自治区");
        when(productMapper.selectById(1)).thenReturn(testProduct);

        boolean result = purchaseLimitService.checkRegionRestriction(1, "北京市");

        assertTrue(result);
    }

    @Test
    @DisplayName("检查区域限售 - 不支持配送")
    void testCheckRegionRestriction_NotShippable() {
        testProduct.setRestrictedRegions("西藏自治区，新疆维吾尔自治区");
        when(productMapper.selectById(1)).thenReturn(testProduct);

        boolean result = purchaseLimitService.checkRegionRestriction(1, "西藏自治区拉萨市");

        assertFalse(result);
    }

    @Test
    @DisplayName("检查区域限售 - 活体宠物限售地区")
    void testCheckRegionRestriction_LivePetRestricted() {
        testProduct.setTradeMode("活体");
        testProduct.setRestrictedRegions(null);
        when(productMapper.selectById(1)).thenReturn(testProduct);

        boolean result = purchaseLimitService.checkRegionRestriction(1, "西藏自治区");

        assertFalse(result);
    }

    @Test
    @DisplayName("检查区域限售 - 活体宠物非限售地区")
    void testCheckRegionRestriction_LivePetShippable() {
        testProduct.setTradeMode("活体");
        testProduct.setRestrictedRegions(null);
        when(productMapper.selectById(1)).thenReturn(testProduct);

        boolean result = purchaseLimitService.checkRegionRestriction(1, "北京市");

        assertTrue(result);
    }

    @Test
    @DisplayName("检查区域限售 - 商品不存在")
    void testCheckRegionRestriction_ProductNotFound() {
        when(productMapper.selectById(1)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            purchaseLimitService.checkRegionRestriction(1, "北京市");
        });

        assertEquals("商品不存在", exception.getMessage());
    }

    @Test
    @DisplayName("获取限售地区列表 - 有限制")
    void testGetRestrictedRegions_WithRestrictions() {
        testProduct.setRestrictedRegions("西藏自治区，新疆维吾尔自治区，青海省");
        when(productMapper.selectById(1)).thenReturn(testProduct);

        List<String> result = purchaseLimitService.getRestrictedRegions(1);

        assertNotNull(result);
        assertEquals(3, result.size());
        assertTrue(result.contains("西藏自治区"));
        assertTrue(result.contains("新疆维吾尔自治区"));
        assertTrue(result.contains("青海省"));
    }

    @Test
    @DisplayName("获取限售地区列表 - 无限制")
    void testGetRestrictedRegions_NoRestrictions() {
        testProduct.setRestrictedRegions(null);
        when(productMapper.selectById(1)).thenReturn(testProduct);

        List<String> result = purchaseLimitService.getRestrictedRegions(1);

        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("获取限售地区列表 - 商品不存在")
    void testGetRestrictedRegions_ProductNotFound() {
        when(productMapper.selectById(1)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            purchaseLimitService.getRestrictedRegions(1);
        });

        assertEquals("商品不存在", exception.getMessage());
    }

    @Test
    @DisplayName("综合测试 - 多个订单累计购买数量")
    void testMultipleOrdersCumulative() {
        ProductOrder order1 = new ProductOrder();
        order1.setId(1);
        order1.setUserId(1);
        order1.setStatus("completed");

        ProductOrder order2 = new ProductOrder();
        order2.setId(2);
        order2.setUserId(1);
        order2.setStatus("completed");

        ProductOrderItem item1 = new ProductOrderItem();
        item1.setOrderId(1);
        item1.setProductId(1);
        item1.setQuantity(2);

        ProductOrderItem item2 = new ProductOrderItem();
        item2.setOrderId(2);
        item2.setProductId(1);
        item2.setQuantity(3);

        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(order1, order2));
        when(productOrderItemMapper.selectByOrderIds(anyList()))
            .thenReturn(Arrays.asList(item1, item2));

        int result = purchaseLimitService.getUserPurchasedQuantity(1, 1);

        assertEquals(5, result);
    }

    @Test
    @DisplayName("综合测试 - 未完成订单不计入")
    void testUncompletedOrdersNotCounted() {
        ProductOrder completedOrder = new ProductOrder();
        completedOrder.setId(1);
        completedOrder.setUserId(1);
        completedOrder.setStatus("completed");

        ProductOrder pendingOrder = new ProductOrder();
        pendingOrder.setId(2);
        pendingOrder.setUserId(1);
        pendingOrder.setStatus("pending");

        ProductOrderItem completedItem = new ProductOrderItem();
        completedItem.setOrderId(1);
        completedItem.setProductId(1);
        completedItem.setQuantity(2);

        ProductOrderItem pendingItem = new ProductOrderItem();
        pendingItem.setOrderId(2);
        pendingItem.setProductId(1);
        pendingItem.setQuantity(5);

        when(productOrderMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(completedOrder));
        when(productOrderItemMapper.selectByOrderIds(anyList()))
            .thenReturn(Arrays.asList(completedItem));

        int result = purchaseLimitService.getUserPurchasedQuantity(1, 1);

        assertEquals(2, result);
    }
}
