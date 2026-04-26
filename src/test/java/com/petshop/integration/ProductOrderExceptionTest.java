package com.petshop.integration;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.PetManagementSystemApplication;
import com.petshop.dto.CreateOrderRequest;
import com.petshop.entity.*;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.*;
import com.petshop.service.ProductOrderService;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = PetManagementSystemApplication.class)
@ActiveProfiles("test")
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@DisplayName("商品订单异常场景集成测试")
class ProductOrderExceptionTest {

    @Autowired
    private ProductOrderService productOrderService;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private ProductOrderMapper productOrderMapper;

    @Autowired
    private ProductOrderItemMapper productOrderItemMapper;

    @Autowired
    private AddressMapper addressMapper;

    private User testUser;
    private User anotherUser;
    private Merchant testMerchant;
    private Product testProduct;
    private Address testAddress;

    @BeforeEach
    void setUp() {
        cleanupTestData();
        testUser = createAndSaveTestUser("testuser_exception");
        anotherUser = createAndSaveTestUser("anotheruser_exception");
        testMerchant = createAndSaveTestMerchant("Exception Test Merchant");
        testProduct = createAndSaveTestProduct(testMerchant.getId(), 10);
        testAddress = createAndSaveTestAddress(testUser.getId());
    }

    private void cleanupTestData() {
        productOrderItemMapper.delete(new LambdaQueryWrapper<>());
        productOrderMapper.delete(new LambdaQueryWrapper<>());
        addressMapper.delete(new LambdaQueryWrapper<>());
        productMapper.delete(new LambdaQueryWrapper<>());
        merchantMapper.delete(new LambdaQueryWrapper<>());
        userMapper.delete(new LambdaQueryWrapper<>());
    }

    @Nested
    @DisplayName("1. 异常场景测试")
    @Order(1)
    class ExceptionTests {

        @Test
        @Transactional
        @DisplayName("库存不足时创建订单应抛出BadRequestException")
        void testInsufficientStock() {
            CreateOrderRequest.OrderItemRequest itemRequest = new CreateOrderRequest.OrderItemRequest(testProduct.getId(), 100);
            CreateOrderRequest request = new CreateOrderRequest(
                    List.of(itemRequest),
                    testAddress.getId(),
                    "wechat",
                    null
            );

            BadRequestException exception = assertThrows(BadRequestException.class, () -> {
                productOrderService.createOrder(testUser.getId(), request);
            });

            assertTrue(exception.getMessage().contains("Insufficient stock"));
            assertEquals(10, productMapper.selectById(testProduct.getId()).getStock());
        }

        @Test
        @Transactional
        @DisplayName("支付已支付或已取消的订单应抛出BadRequestException")
        void testPayFailure_InvalidStatus() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "paid");
            order.setPaidAt(LocalDateTime.now());
            productOrderMapper.updateById(order);

            BadRequestException exception = assertThrows(BadRequestException.class, () -> {
                productOrderService.payOrder(order.getId(), testUser.getId(), "alipay");
            });

            assertTrue(exception.getMessage().contains("cannot be paid"));
        }

        @Test
        @Transactional
        @DisplayName("用户取消待支付订单应成功")
        void testCancelOrderByUser() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "pending");

            productOrderService.cancelOrder(order.getId(), testUser.getId());

            ProductOrder cancelledOrder = productOrderMapper.selectById(order.getId());
            assertEquals("cancelled", cancelledOrder.getStatus());
            assertNotNull(cancelledOrder.getCancelledAt());
        }

        @Test
        @Transactional
        @DisplayName("取消已支付订单应恢复库存")
        void testCancelOrder_RestoreStock() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "paid");
            order.setPaidAt(LocalDateTime.now());
            productOrderMapper.updateById(order);

            createOrderItem(order.getId(), testProduct.getId(), 3);
            int originalStock = testProduct.getStock();

            productOrderService.cancelOrder(order.getId(), testUser.getId());

            Product cancelledOrder = productMapper.selectById(testProduct.getId());
            assertEquals(originalStock + 3, cancelledOrder.getStock());
        }

        @Test
        @Transactional
        @DisplayName("退款订单应成功且恢复库存")
        void testRefundOrder() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "paid");
            order.setPaidAt(LocalDateTime.now());
            productOrderMapper.updateById(order);

            createOrderItem(order.getId(), testProduct.getId(), 2);
            int originalStock = testProduct.getStock();

            productOrderService.refundOrder(order.getId(), testUser.getId(), "商品有问题");

            ProductOrder refundedOrder = productOrderMapper.selectById(order.getId());
            assertEquals("cancelled", refundedOrder.getStatus());

            Product updatedProduct = productMapper.selectById(testProduct.getId());
            assertEquals(originalStock + 2, updatedProduct.getStock());
        }

        @Test
        @Transactional
        @DisplayName("重复确认收货应抛出BadRequestException")
        void testDuplicateConfirmReceive() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "shipped");
            order.setShippedAt(LocalDateTime.now());
            productOrderMapper.updateById(order);

            productOrderService.confirmReceive(order.getId(), testUser.getId());

            BadRequestException exception = assertThrows(BadRequestException.class, () -> {
                productOrderService.confirmReceive(order.getId(), testUser.getId());
            });

            assertTrue(exception.getMessage().contains("cannot be confirmed"));
        }

        @Test
        @Transactional
        @DisplayName("从pending状态直接发货应失败（用户视角确认收货测试）")
        void testInvalidStateTransition_ShipFromPending() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "pending");

            BadRequestException exception = assertThrows(BadRequestException.class, () -> {
                productOrderService.confirmReceive(order.getId(), testUser.getId());
            });

            assertTrue(exception.getMessage().contains("cannot be confirmed"));
        }

        @Test
        @Transactional
        @DisplayName("访问不存在的订单应抛出ResourceNotFoundException")
        void testOrderNotFound() {
            ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
                productOrderService.payOrder(99999, testUser.getId(), "alipay");
            });

            assertTrue(exception.getMessage().contains("Order not found"));
        }

        @Test
        @Transactional
        @DisplayName("用户访问其他用户的订单应抛出BadRequestException")
        void testUnauthorizedAccess() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "pending");

            BadRequestException exception = assertThrows(BadRequestException.class, () -> {
                productOrderService.payOrder(order.getId(), anotherUser.getId(), "alipay");
            });

            assertTrue(exception.getMessage().contains("permission") || exception.getMessage().contains("don't have permission"));
        }
    }

    @Nested
    @DisplayName("2. 数据一致性测试")
    @Order(2)
    class DataConsistencyTests {

        @Test
        @Transactional
        @DisplayName("创建订单后库存应减少")
        void testStockDeductionOnOrderCreate() {
            int originalStock = testProduct.getStock();
            CreateOrderRequest.OrderItemRequest itemRequest = new CreateOrderRequest.OrderItemRequest(testProduct.getId(), 3);
            CreateOrderRequest request = new CreateOrderRequest(
                    List.of(itemRequest),
                    testAddress.getId(),
                    "wechat",
                    null
            );

            productOrderService.createOrder(testUser.getId(), request);

            Product updatedProduct = productMapper.selectById(testProduct.getId());
            assertEquals(originalStock - 3, updatedProduct.getStock());
        }

        @Test
        @Transactional
        @DisplayName("取消订单后库存应恢复")
        void testStockRestorationOnCancel() {
            int originalStock = testProduct.getStock();

            CreateOrderRequest.OrderItemRequest itemRequest = new CreateOrderRequest.OrderItemRequest(testProduct.getId(), 5);
            CreateOrderRequest request = new CreateOrderRequest(
                    List.of(itemRequest),
                    testAddress.getId(),
                    "wechat",
                    null
            );

            productOrderService.createOrder(testUser.getId(), request);

            Product updatedProductBeforeCancel = productMapper.selectById(testProduct.getId());
            assertEquals(originalStock - 5, updatedProductBeforeCancel.getStock());

            ProductOrder order = productOrderMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                            .eq(ProductOrder::getUserId, testUser.getId())
                            .orderByDesc(ProductOrder::getId)
                            .last("LIMIT 1")
            ).get(0);

            order.setStatus("paid");
            order.setPaidAt(LocalDateTime.now());
            productOrderMapper.updateById(order);

            productOrderService.cancelOrder(order.getId(), testUser.getId());

            Product restoredProduct = productMapper.selectById(testProduct.getId());
            assertEquals(originalStock, restoredProduct.getStock());
        }
    }

    @Nested
    @DisplayName("3. 订单状态流转边界测试")
    @Order(3)
    class StatusTransitionTests {

        @Test
        @Transactional
        @DisplayName("待支付订单不能确认收货")
        void testConfirmReceiveFromPendingFails() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "pending");

            BadRequestException exception = assertThrows(BadRequestException.class, () -> {
                productOrderService.confirmReceive(order.getId(), testUser.getId());
            });

            assertTrue(exception.getMessage().contains("cannot be confirmed"));
        }

        @Test
        @Transactional
        @DisplayName("已取消订单不能支付")
        void testPayCancelledOrderFails() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "cancelled");
            order.setCancelledAt(LocalDateTime.now());
            productOrderMapper.updateById(order);

            BadRequestException exception = assertThrows(BadRequestException.class, () -> {
                productOrderService.payOrder(order.getId(), testUser.getId(), "wechat");
            });

            assertTrue(exception.getMessage().contains("cannot be paid"));
        }

        @Test
        @Transactional
        @DisplayName("已完成订单不能取消")
        void testCancelCompletedOrderFails() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "completed");
            order.setCompletedAt(LocalDateTime.now());
            productOrderMapper.updateById(order);

            BadRequestException exception = assertThrows(BadRequestException.class, () -> {
                productOrderService.cancelOrder(order.getId(), testUser.getId());
            });

            assertTrue(exception.getMessage().contains("cannot be cancelled"));
        }

        @Test
        @Transactional
        @DisplayName("已完成订单不能退款")
        void testRefundCompletedOrderFails() {
            ProductOrder order = createAndSaveTestOrder(testUser.getId(), testMerchant.getId(), "completed");
            order.setCompletedAt(LocalDateTime.now());
            productOrderMapper.updateById(order);

            BadRequestException exception = assertThrows(BadRequestException.class, () -> {
                productOrderService.refundOrder(order.getId(), testUser.getId(), "不想要了");
            });

            assertTrue(exception.getMessage().contains("cannot be refunded"));
        }
    }

    private User createAndSaveTestUser(String username) {
        User user = new User();
        user.setUsername(username);
        user.setEmail(username + "@test.com");
        user.setPassword("password123");
        user.setPhone("138" + String.format("%08d", Math.abs(username.hashCode() % 100000000)));
        user.setStatus("active");
        userMapper.insert(user);
        return user;
    }

    private Merchant createAndSaveTestMerchant(String name) {
        Merchant merchant = new Merchant();
        merchant.setName(name);
        merchant.setContactPerson("Test Contact");
        merchant.setEmail(name.replaceAll(" ", "_").toLowerCase() + "@merchant.com");
        merchant.setPassword("merchant123");
        merchant.setPhone("139" + String.format("%08d", Math.abs(name.hashCode() % 100000000)));
        merchant.setAddress("Test Address");
        merchant.setStatus("approved");
        merchantMapper.insert(merchant);
        return merchant;
    }

    private Product createAndSaveTestProduct(Integer merchantId, Integer stock) {
        Product product = new Product();
        product.setMerchantId(merchantId);
        product.setName("Exception Test Product " + System.currentTimeMillis());
        product.setDescription("Test Product Description");
        product.setPrice(new BigDecimal("99.99"));
        product.setStock(stock);
        product.setStatus("enabled");
        productMapper.insert(product);
        return product;
    }

    private Address createAndSaveTestAddress(Integer userId) {
        Address address = new Address();
        address.setUserId(userId);
        address.setContactName("Test Contact");
        address.setPhone("13800138000");
        address.setProvince("Beijing");
        address.setCity("Beijing");
        address.setDistrict("Chaoyang");
        address.setDetailAddress("Test Street 123");
        address.setIsDefault(true);
        addressMapper.insert(address);
        return address;
    }

    private ProductOrder createAndSaveTestOrder(Integer userId, Integer merchantId, String status) {
        ProductOrder order = new ProductOrder();
        order.setOrderNo("ORD" + System.currentTimeMillis());
        order.setUserId(userId);
        order.setMerchantId(merchantId);
        order.setTotalPrice(new BigDecimal("199.99"));
        order.setFreight(BigDecimal.ZERO);
        order.setStatus(status);
        order.setShippingAddress("Test Address");
        order.setRemark("Exception Test Order");
        productOrderMapper.insert(order);
        return order;
    }

    private ProductOrderItem createOrderItem(Integer orderId, Integer productId, Integer quantity) {
        Product product = productMapper.selectById(productId);
        ProductOrderItem item = new ProductOrderItem();
        item.setOrderId(orderId);
        item.setProductId(productId);
        item.setQuantity(quantity);
        item.setPrice(product.getPrice());
        productOrderItemMapper.insert(item);
        return item;
    }
}