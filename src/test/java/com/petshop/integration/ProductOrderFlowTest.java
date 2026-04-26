package com.petshop.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.TestDataInitializer;
import com.petshop.config.TestRedisConfig;
import com.petshop.dto.*;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.security.JwtUtils;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestRedisConfig.class)
@Transactional
@DisplayName("商品订单完整流程测试")
class ProductOrderFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private PasswordEncoder passwordEncoder;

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
    private Merchant testMerchant;
    private Product testProduct;
    private Address testAddress;
    private String testUserPassword = TestDataInitializer.TEST_USER_PASSWORD;
    private String testMerchantPassword = TestDataInitializer.TEST_MERCHANT_PASSWORD;
    private String userToken;
    private String merchantToken;

    @BeforeEach
    void setUp() throws Exception {
        testUser = userMapper.selectByPhone("13800138001");
        testMerchant = merchantMapper.selectByPhone("13900139001");

        if (testUser == null) {
            testUser = new User();
            testUser.setUsername("testuser");
            testUser.setPhone("13800138001");
            testUser.setEmail("testuser@example.com");
            testUser.setPassword(passwordEncoder.encode(testUserPassword));
            testUser.setStatus("active");
            testUser.setCreatedAt(LocalDateTime.now());
            testUser.setUpdatedAt(LocalDateTime.now());
            userMapper.insert(testUser);
        }

        if (testMerchant == null) {
            testMerchant = new Merchant();
            testMerchant.setName("Test Merchant");
            testMerchant.setContactPerson("Test Contact");
            testMerchant.setPhone("13900139001");
            testMerchant.setEmail("merchant@example.com");
            testMerchant.setPassword(passwordEncoder.encode(testMerchantPassword));
            testMerchant.setAddress("Test Address 123");
            testMerchant.setStatus("approved");
            testMerchant.setCreatedAt(LocalDateTime.now());
            testMerchant.setUpdatedAt(LocalDateTime.now());
            merchantMapper.insert(testMerchant);
        }

        if (testProduct == null || productMapper.selectById(testProduct.getId()) == null) {
            testProduct = new Product();
            testProduct.setMerchantId(testMerchant.getId());
            testProduct.setName("Test Product");
            testProduct.setDescription("Test Product Description");
            testProduct.setPrice(new BigDecimal("100.00"));
            testProduct.setStock(100);
            testProduct.setStatus("enabled");
            testProduct.setCategory("food");
            testProduct.setCreatedAt(LocalDateTime.now());
            testProduct.setUpdatedAt(LocalDateTime.now());
            productMapper.insert(testProduct);
        }

        if (testAddress == null || addressMapper.selectById(testAddress.getId()) == null) {
            testAddress = new Address();
            testAddress.setUserId(testUser.getId());
            testAddress.setContactName("Test User");
            testAddress.setPhone("13800138001");
            testAddress.setProvince("Beijing");
            testAddress.setCity("Beijing");
            testAddress.setDistrict("Chaoyang");
            testAddress.setDetailAddress("Test Street 123");
            testAddress.setIsDefault(true);
            testAddress.setCreatedAt(LocalDateTime.now());
            testAddress.setUpdatedAt(LocalDateTime.now());
            addressMapper.insert(testAddress);
        }

        userToken = loginUser(testUser.getPhone(), testUserPassword);
        merchantToken = loginMerchant(testMerchant.getPhone(), testMerchantPassword);
    }

    @Nested
    @DisplayName("订单正向流程测试")
    class ForwardFlowTests {

        @Test
        @DisplayName("浏览商品列表")
        void testBrowseProducts() throws Exception {
            mockMvc.perform(get("/api/merchant/products")
                            .header("Authorization", "Bearer " + merchantToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data").isArray());
        }

        @Test
        @DisplayName("浏览商品详情")
        void testBrowseProductDetail() throws Exception {
            mockMvc.perform(get("/api/merchant/products/" + testProduct.getId())
                            .header("Authorization", "Bearer " + merchantToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.name").value(testProduct.getName()))
                    .andExpect(jsonPath("$.data.price").value(100.00));
        }

        @Test
        @DisplayName("创建订单 - 成功")
        void testCreateOrder() throws Exception {
            String requestBody = String.format("""
                {
                    "items": [{"productId": %d, "quantity": 2}],
                    "addressId": %d,
                    "paymentMethod": "wechat",
                    "remark": "Test order"
                }
                """, testProduct.getId(), testAddress.getId());

            MvcResult result = mockMvc.perform(post("/api/user/orders")
                            .header("Authorization", "Bearer " + userToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.code").value(201))
                    .andExpect(jsonPath("$.data.orderId").exists())
                    .andExpect(jsonPath("$.data.orderNo").exists())
                    .andReturn();

            String responseBody = result.getResponse().getContentAsString();
            ApiResponse response = objectMapper.readValue(responseBody, ApiResponse.class);
            @SuppressWarnings("unchecked")
            Map<String, Object> data = (Map<String, Object>) response.getData();
            Integer orderId = (Integer) data.get("orderId");

            ProductOrder order = productOrderMapper.selectById(orderId);
            assertNotNull(order);
            assertEquals("pending", order.getStatus());
            assertEquals(new BigDecimal("200.00"), order.getTotalPrice());
            assertEquals(testUser.getId(), order.getUserId());
            assertEquals(testMerchant.getId(), order.getMerchantId());

            List<ProductOrderItem> items = productOrderItemMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrderItem>()
                            .eq(ProductOrderItem::getOrderId, orderId));
            assertEquals(1, items.size());
            assertEquals(2, items.get(0).getQuantity());
            assertEquals(testProduct.getId(), items.get(0).getProductId());
        }

        @Test
        @DisplayName("支付订单 - 成功")
        void testPayOrder() throws Exception {
            ProductOrder order = createTestOrder();

            String requestBody = """
                {
                    "payMethod": "alipay"
                }
                """;

            mockMvc.perform(post("/api/user/orders/" + order.getId() + "/pay")
                            .header("Authorization", "Bearer " + userToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.payId").exists());

            ProductOrder updatedOrder = productOrderMapper.selectById(order.getId());
            assertEquals("paid", updatedOrder.getStatus());
            assertNotNull(updatedOrder.getPaidAt());
            assertNotNull(updatedOrder.getTransactionId());
        }

        @Test
        @DisplayName("商家发货 - 成功")
        void testMerchantShipOrder() throws Exception {
            ProductOrder order = createAndPayOrder();

            String requestBody = """
                {
                    "logisticsCompany": "SF Express",
                    "trackingNumber": "SF123456789"
                }
                """;

            mockMvc.perform(put("/api/merchant/product-orders/" + order.getId() + "/logistics")
                            .header("Authorization", "Bearer " + merchantToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));

            ProductOrder updatedOrder = productOrderMapper.selectById(order.getId());
            assertEquals("shipped", updatedOrder.getStatus());
            assertNotNull(updatedOrder.getShippedAt());
            assertEquals("SF Express", updatedOrder.getLogisticsCompany());
            assertEquals("SF123456789", updatedOrder.getLogisticsNumber());
        }

        @Test
        @DisplayName("确认收货 - 成功")
        void testConfirmReceive() throws Exception {
            ProductOrder order = createAndShipOrder();

            mockMvc.perform(put("/api/user/orders/" + order.getId() + "/confirm")
                            .header("Authorization", "Bearer " + userToken))
                    .andExpect(status().isOk());

            ProductOrder updatedOrder = productOrderMapper.selectById(order.getId());
            assertEquals("completed", updatedOrder.getStatus());
            assertNotNull(updatedOrder.getCompletedAt());
        }
    }

    @Nested
    @DisplayName("订单状态转换验证")
    class StateTransitionTests {

        @Test
        @DisplayName("验证订单状态转换流程：pending -> paid -> shipped -> completed")
        void testOrderStatusTransition() throws Exception {
            ProductOrder order = createTestOrder();
            assertEquals("pending", order.getStatus());
            assertNull(order.getPaidAt());
            assertNull(order.getShippedAt());
            assertNull(order.getCompletedAt());

            order = payOrder(order.getId());
            assertEquals("paid", order.getStatus());
            assertNotNull(order.getPaidAt());
            assertNull(order.getShippedAt());
            assertNull(order.getCompletedAt());

            order = shipOrder(order.getId());
            assertEquals("shipped", order.getStatus());
            assertNotNull(order.getPaidAt());
            assertNotNull(order.getShippedAt());
            assertNull(order.getCompletedAt());

            order = confirmReceiveOrder(order.getId());
            assertEquals("completed", order.getStatus());
            assertNotNull(order.getPaidAt());
            assertNotNull(order.getShippedAt());
            assertNotNull(order.getCompletedAt());
        }

        @Test
        @DisplayName("验证订单时间戳正确性")
        void testOrderTimestamps() throws Exception {
            LocalDateTime beforeCreate = LocalDateTime.now().minusSeconds(1);

            ProductOrder order = createTestOrder();

            LocalDateTime afterCreate = LocalDateTime.now().plusSeconds(1);
            assertNotNull(order.getCreatedAt());
            assertTrue(order.getCreatedAt().isAfter(beforeCreate));
            assertTrue(order.getCreatedAt().isBefore(afterCreate));

            order = payOrder(order.getId());
            assertNotNull(order.getPaidAt());
            assertTrue(order.getPaidAt().isAfter(beforeCreate));

            order = shipOrder(order.getId());
            assertNotNull(order.getShippedAt());
            assertTrue(order.getShippedAt().isAfter(order.getPaidAt()));

            order = confirmReceiveOrder(order.getId());
            assertNotNull(order.getCompletedAt());
            assertTrue(order.getCompletedAt().isAfter(order.getShippedAt()));
        }

        @Test
        @DisplayName("验证订单总金额计算正确性")
        void testOrderTotalPriceCalculation() throws Exception {
            Product product1 = new Product();
            product1.setMerchantId(testMerchant.getId());
            product1.setName("Product 1");
            product1.setPrice(new BigDecimal("50.00"));
            product1.setStock(100);
            product1.setStatus("enabled");
            product1.setCreatedAt(LocalDateTime.now());
            product1.setUpdatedAt(LocalDateTime.now());
            productMapper.insert(product1);

            Product product2 = new Product();
            product2.setMerchantId(testMerchant.getId());
            product2.setName("Product 2");
            product2.setPrice(new BigDecimal("30.00"));
            product2.setStock(100);
            product2.setStatus("enabled");
            product2.setCreatedAt(LocalDateTime.now());
            product2.setUpdatedAt(LocalDateTime.now());
            productMapper.insert(product2);

            String requestBody = String.format("""
                {
                    "items": [
                        {"productId": %d, "quantity": 3},
                        {"productId": %d, "quantity": 2}
                    ],
                    "addressId": %d,
                    "paymentMethod": "wechat"
                }
                """, product1.getId(), product2.getId(), testAddress.getId());

            MvcResult result = mockMvc.perform(post("/api/user/orders")
                            .header("Authorization", "Bearer " + userToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isCreated())
                    .andReturn();

            String responseBody = result.getResponse().getContentAsString();
            ApiResponse response = objectMapper.readValue(responseBody, ApiResponse.class);
            @SuppressWarnings("unchecked")
            Map<String, Object> data = (Map<String, Object>) response.getData();
            Integer orderId = (Integer) data.get("orderId");

            ProductOrder order = productOrderMapper.selectById(orderId);
            BigDecimal expectedTotal = new BigDecimal("50.00").multiply(new BigDecimal("3"))
                    .add(new BigDecimal("30.00").multiply(new BigDecimal("2")));
            assertEquals(0, expectedTotal.compareTo(order.getTotalPrice()));
        }
    }

    private ProductOrder createTestOrder() {
        ProductOrder order = new ProductOrder();
        order.setOrderNo("ORD" + System.currentTimeMillis());
        order.setUserId(testUser.getId());
        order.setMerchantId(testMerchant.getId());
        order.setTotalPrice(new BigDecimal("200.00"));
        order.setFreight(BigDecimal.ZERO);
        order.setStatus("pending");
        order.setPayMethod("wechat");
        order.setShippingAddress("Beijing Beijing Chaoyang Test Street 123 (Test User 13800138001)");
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        productOrderMapper.insert(order);

        ProductOrderItem item = new ProductOrderItem();
        item.setOrderId(order.getId());
        item.setProductId(testProduct.getId());
        item.setQuantity(2);
        item.setPrice(testProduct.getPrice());
        productOrderItemMapper.insert(item);

        return order;
    }

    private ProductOrder createAndPayOrder() throws Exception {
        ProductOrder order = createTestOrder();

        String requestBody = """
            {
                "payMethod": "alipay"
            }
            """;

        mockMvc.perform(post("/api/user/orders/" + order.getId() + "/pay")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk());

        return productOrderMapper.selectById(order.getId());
    }

    private ProductOrder createAndShipOrder() throws Exception {
        ProductOrder order = createAndPayOrder();

        String requestBody = """
            {
                "logisticsCompany": "SF Express",
                "trackingNumber": "SF123456789"
            }
            """;

        mockMvc.perform(put("/api/merchant/product-orders/" + order.getId() + "/logistics")
                        .header("Authorization", "Bearer " + merchantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk());

        return productOrderMapper.selectById(order.getId());
    }

    private ProductOrder payOrder(Integer orderId) throws Exception {
        String requestBody = """
            {
                "payMethod": "alipay"
            }
            """;

        mockMvc.perform(post("/api/user/orders/" + orderId + "/pay")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk());

        return productOrderMapper.selectById(orderId);
    }

    private ProductOrder shipOrder(Integer orderId) throws Exception {
        String requestBody = """
            {
                "logisticsCompany": "SF Express",
                "trackingNumber": "SF123456789"
            }
            """;

        mockMvc.perform(put("/api/merchant/product-orders/" + orderId + "/logistics")
                        .header("Authorization", "Bearer " + merchantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk());

        return productOrderMapper.selectById(orderId);
    }

    private ProductOrder confirmReceiveOrder(Integer orderId) throws Exception {
        mockMvc.perform(put("/api/user/orders/" + orderId + "/confirm")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk());

        return productOrderMapper.selectById(orderId);
    }

    private String loginUser(String phone, String password) throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setPhone(phone);
        loginRequest.setPassword(password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        ApiResponse response = objectMapper.readValue(responseBody, ApiResponse.class);
        @SuppressWarnings("unchecked")
        Map<String, Object> data = (Map<String, Object>) response.getData();
        return (String) data.get("token");
    }

    private String loginMerchant(String phone, String password) throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setPhone(phone);
        loginRequest.setPassword(password);

        MvcResult result = mockMvc.perform(post("/api/auth/merchant/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        ApiResponse response = objectMapper.readValue(responseBody, ApiResponse.class);
        @SuppressWarnings("unchecked")
        Map<String, Object> data = (Map<String, Object>) response.getData();
        return (String) data.get("token");
    }
}