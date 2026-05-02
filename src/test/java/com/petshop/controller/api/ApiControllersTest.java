package com.petshop.controller.api;

import com.petshop.base.AbstractControllerTest;
import com.petshop.dto.*;
import com.petshop.service.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("API 接口测试")
class ApiControllersTest extends AbstractControllerTest {

    @MockBean
    private AuthService authService;

    @MockBean
    private PetServiceService petServiceService;

    @MockBean
    private MerchantService merchantService;

    @MockBean
    private ProductService productService;

    @MockBean
    private AdminCategoryService adminCategoryService;

    @MockBean
    private PetTypeService petTypeService;

    @MockBean
    private TradeModeService tradeModeService;

    @MockBean
    private DeliveryMethodService deliveryMethodService;

    @Nested
    @DisplayName("公共 API 测试")
    class PublicApiTest {

        @Test
        @DisplayName("测试获取服务列表")
        void testGetServices() throws Exception {
            com.petshop.entity.PetService service = new com.petshop.entity.PetService();
            service.setId(1);
            service.setName("宠物美容");
            service.setPrice(100.0);

            when(petServiceService.findAll()).thenReturn(Arrays.asList(service));

            mockMvc.perform(get("/api/public/services"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].id").value(1))
                    .andExpect(jsonPath("$[0].name").value("宠物美容"));
        }

        @Test
        @DisplayName("测试获取服务详情 - 存在")
        void testGetServiceById() throws Exception {
            com.petshop.entity.PetService service = new com.petshop.entity.PetService();
            service.setId(1);
            service.setName("宠物美容");
            service.setPrice(100.0);

            when(petServiceService.findById(1)).thenReturn(service);

            mockMvc.perform(get("/api/public/services/1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.id").value(1))
                    .andExpect(jsonPath("$.name").value("宠物美容"));
        }

        @Test
        @DisplayName("测试获取服务详情 - 不存在")
        void testGetServiceByIdNotFound() throws Exception {
            when(petServiceService.findById(999)).thenReturn(null);

            mockMvc.perform(get("/api/public/services/999"))
                    .andExpect(status().isNotFound());
        }

        @Test
        @DisplayName("测试获取商家列表")
        void testGetMerchants() throws Exception {
            com.petshop.entity.Merchant merchant = new com.petshop.entity.Merchant();
            merchant.setId(1);
            merchant.setName("测试商家");
            merchant.setStatus("approved");

            when(merchantService.findAll()).thenReturn(Arrays.asList(merchant));

            mockMvc.perform(get("/api/public/merchants"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].id").value(1))
                    .andExpect(jsonPath("$[0].name").value("测试商家"));
        }

        @Test
        @DisplayName("测试获取商家详情 - 存在")
        void testGetMerchantById() throws Exception {
            com.petshop.entity.Merchant merchant = new com.petshop.entity.Merchant();
            merchant.setId(1);
            merchant.setName("测试商家");
            merchant.setStatus("approved");

            when(merchantService.findById(1)).thenReturn(merchant);

            mockMvc.perform(get("/api/public/merchants/1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.id").value(1));
        }

        @Test
        @DisplayName("测试获取商家详情 - 不存在")
        void testGetMerchantByIdNotFound() throws Exception {
            when(merchantService.findById(999)).thenReturn(null);

            mockMvc.perform(get("/api/public/merchants/999"))
                    .andExpect(status().isNotFound());
        }

        @Test
        @DisplayName("测试获取商品列表")
        void testGetProducts() throws Exception {
            com.petshop.entity.Product product = new com.petshop.entity.Product();
            product.setId(1);
            product.setName("测试商品");
            product.setStatus("enabled");

            when(productService.findByStatus("enabled")).thenReturn(Arrays.asList(product));

            mockMvc.perform(get("/api/public/products"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].id").value(1));
        }

        @Test
        @DisplayName("测试获取商品详情")
        void testGetProductById() throws Exception {
            com.petshop.entity.Product product = new com.petshop.entity.Product();
            product.setId(1);
            product.setName("测试商品");

            when(productService.findById(1)).thenReturn(product);

            mockMvc.perform(get("/api/public/products/1"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.id").value(1));
        }

        @Test
        @DisplayName("测试获取分类树")
        void testGetCategories() throws Exception {
            List<CategoryDTO> categoryTree = Collections.emptyList();
            when(adminCategoryService.getCategoryTree(true)).thenReturn(categoryTree);

            mockMvc.perform(get("/api/public/categories"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试获取宠物类型列表")
        void testGetPetTypes() throws Exception {
            when(petTypeService.findActive()).thenReturn(Collections.emptyList());

            mockMvc.perform(get("/api/public/pet-types"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试获取交易模式列表")
        void testGetTradeModes() throws Exception {
            when(tradeModeService.findByStatus(true)).thenReturn(Collections.emptyList());

            mockMvc.perform(get("/api/public/trade-modes"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试获取配送方式列表")
        void testGetDeliveryMethods() throws Exception {
            when(deliveryMethodService.findByStatus(true)).thenReturn(Collections.emptyList());

            mockMvc.perform(get("/api/public/delivery-methods"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }
    }

    @Nested
    @DisplayName("认证 API 测试")
    class AuthApiTest {

        @Test
        @DisplayName("测试用户登录 - 成功")
        void testLoginSuccess() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setLoginIdentifier("13800138000");
            request.setPassword("123456");

            LoginResponse response = new LoginResponse();
            response.setToken("test-token");
            response.setUserId(1);

            when(authService.login(any(LoginRequest.class))).thenReturn(response);

            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.token").value("test-token"));
        }

        @Test
        @DisplayName("测试用户登录 - 缺少手机号")
        void testLoginMissingPhone() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setPassword("123456");

            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false));
        }

        @Test
        @DisplayName("测试用户登录 - 缺少密码")
        void testLoginMissingPassword() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setLoginIdentifier("13800138000");

            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false));
        }

        @Test
        @DisplayName("测试用户注册 - 成功")
        void testRegisterSuccess() throws Exception {
            RegisterRequest request = new RegisterRequest();
            request.setPhone("13800138000");
            request.setPassword("123456");

            LoginResponse response = new LoginResponse();
            response.setToken("test-token");
            response.setUserId(1);

            when(authService.register(any(RegisterRequest.class))).thenReturn(response);

            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试用户注册 - 密码太短")
        void testRegisterShortPassword() throws Exception {
            RegisterRequest request = new RegisterRequest();
            request.setPhone("13800138000");
            request.setPassword("123");

            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false));
        }

        @Test
        @DisplayName("测试用户登出")
        void testLogout() throws Exception {
            mockMvc.perform(post("/api/auth/logout"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试获取用户信息")
        void testGetUserInfo() throws Exception {
            UserDTO user = new UserDTO();
            user.setId(1);
            user.setPhone("13800138000");

            when(authService.getCurrentUser()).thenReturn(user);

            mockMvc.perform(get("/api/auth/userinfo"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试更新用户信息")
        void testUpdateUserInfo() throws Exception {
            UserDTO user = new UserDTO();
            user.setId(1);
            user.setPhone("13800138000");

            when(authService.updateUserInfo(any(UserDTO.class))).thenReturn(user);

            mockMvc.perform(put("/api/auth/userinfo")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(user)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试修改密码 - 成功")
        void testChangePasswordSuccess() throws Exception {
            ChangePasswordRequest request = new ChangePasswordRequest();
            request.setOldPassword("123456");
            request.setNewPassword("654321");

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);

            when(authService.changePassword(any(ChangePasswordRequest.class))).thenReturn(result);

            mockMvc.perform(put("/api/auth/password")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试修改密码 - 新密码太短")
        void testChangePasswordShortPassword() throws Exception {
            ChangePasswordRequest request = new ChangePasswordRequest();
            request.setOldPassword("123456");
            request.setNewPassword("123");

            mockMvc.perform(put("/api/auth/password")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false));
        }

        @Test
        @DisplayName("测试发送验证码 - 成功")
        void testSendVerifyCodeSuccess() throws Exception {
            SendVerifyCodeRequest request = new SendVerifyCodeRequest();
            request.setEmail("test@example.com");

            mockMvc.perform(post("/api/auth/sendVerifyCode")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试发送验证码 - 缺少邮箱")
        void testSendVerifyCodeMissingEmail() throws Exception {
            SendVerifyCodeRequest request = new SendVerifyCodeRequest();

            mockMvc.perform(post("/api/auth/sendVerifyCode")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false));
        }

        @Test
        @DisplayName("测试重置密码 - 成功")
        void testResetPasswordSuccess() throws Exception {
            ResetPasswordRequest request = new ResetPasswordRequest();
            request.setEmail("test@example.com");
            request.setVerifyCode("123456");
            request.setPassword("newpassword");

            mockMvc.perform(post("/api/auth/resetPassword")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试重置密码 - 缺少验证码")
        void testResetPasswordMissingCode() throws Exception {
            ResetPasswordRequest request = new ResetPasswordRequest();
            request.setEmail("test@example.com");
            request.setPassword("newpassword");

            mockMvc.perform(post("/api/auth/resetPassword")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false));
        }

        @Test
        @DisplayName("测试商家登录 - 成功")
        void testMerchantLoginSuccess() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setLoginIdentifier("merchant@test.com");
            request.setPassword("123456");

            LoginResponse response = new LoginResponse();
            response.setToken("merchant-token");
            response.setUserId(1);

            when(authService.merchantLogin(any(LoginRequest.class))).thenReturn(response);

            mockMvc.perform(post("/api/auth/merchant/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试管理员登录 - 成功")
        void testAdminLoginSuccess() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setLoginIdentifier("admin");
            request.setPassword("123456");

            LoginResponse response = new LoginResponse();
            response.setToken("admin-token");
            response.setUserId(1);

            when(authService.adminLogin(any(LoginRequest.class))).thenReturn(response);

            mockMvc.perform(post("/api/auth/admin/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试商家注册 - 成功")
        void testMerchantRegisterSuccess() throws Exception {
            MerchantRegisterRequest request = new MerchantRegisterRequest();
            request.setPhone("13800138000");
            request.setPassword("123456");

            Map<String, String> response = new HashMap<>();
            response.put("merchantId", "1");

            when(authService.merchantRegister(any(MerchantRegisterRequest.class))).thenReturn(response);

            mockMvc.perform(post("/api/auth/merchant/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("测试管理员注册 - 成功")
        void testAdminRegisterSuccess() throws Exception {
            AdminRegisterRequest request = new AdminRegisterRequest();
            request.setPassword("123456");

            Map<String, String> response = new HashMap<>();
            response.put("adminId", "1");

            when(authService.adminRegister(any(AdminRegisterRequest.class))).thenReturn(response);

            mockMvc.perform(post("/api/auth/admin/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true));
        }
    }

    @Nested
    @DisplayName("参数验证测试")
    class ValidationTest {

        @Test
        @DisplayName("测试空请求体")
        void testEmptyRequestBody() throws Exception {
            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{}"))
                    .andExpect(status().isBadRequest());
        }

        @Test
        @DisplayName("测试无效 JSON")
        void testInvalidJson() throws Exception {
            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("invalid json"))
                    .andExpect(status().isBadRequest());
        }

        @Test
        @DisplayName("测试缺少 Content-Type")
        void testMissingContentType() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setLoginIdentifier("13800138000");
            request.setPassword("123456");

            mockMvc.perform(post("/api/auth/login")
                            .content(toJson(request)))
                    .andExpect(status().isUnsupportedMediaType());
        }
    }

    @Nested
    @DisplayName("错误处理测试")
    class ErrorHandlingTest {

        @Test
        @DisplayName("测试服务异常 - 登录失败")
        void testLoginServiceException() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setLoginIdentifier("13800138000");
            request.setPassword("wrongpassword");

            when(authService.login(any(LoginRequest.class)))
                    .thenThrow(new RuntimeException("Invalid credentials"));

            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.success").value(false));
        }

        @Test
        @DisplayName("测试服务异常 - 注册失败")
        void testRegisterServiceException() throws Exception {
            RegisterRequest request = new RegisterRequest();
            request.setPhone("13800138000");
            request.setPassword("123456");

            when(authService.register(any(RegisterRequest.class)))
                    .thenThrow(new RuntimeException("Phone already exists"));

            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false));
        }
    }
}
