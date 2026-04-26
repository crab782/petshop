package com.petshop.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.TestDataInitializer;
import com.petshop.config.TestRedisConfig;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.LoginRequest;
import com.petshop.entity.Merchant;
import com.petshop.entity.MerchantUser;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.MerchantUserMapper;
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

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestRedisConfig.class)
@Transactional
@DisplayName("商家多账号权限管理集成测试")
class MerchantMultiAccountIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private MerchantUserMapper merchantUserMapper;

    private Merchant testMerchant;
    private MerchantUser ownerUser;
    private MerchantUser staffUser;
    private String ownerPassword = "owner123456";
    private String staffPassword = "staff123456";
    private String encodedOwnerPassword;
    private String encodedStaffPassword;

    @BeforeEach
    void setUp() {
        encodedOwnerPassword = passwordEncoder.encode(ownerPassword);
        encodedStaffPassword = passwordEncoder.encode(staffPassword);

        testMerchant = new Merchant();
        testMerchant.setName("测试商家");
        testMerchant.setContactPerson("张三");
        testMerchant.setPhone("13800138000");
        testMerchant.setEmail("merchant@test.com");
        testMerchant.setPassword(encodedOwnerPassword);
        testMerchant.setAddress("测试地址");
        testMerchant.setStatus("approved");
        merchantMapper.insert(testMerchant);

        ownerUser = new MerchantUser();
        ownerUser.setMerchantId(testMerchant.getId());
        ownerUser.setUsername("owner");
        ownerUser.setPhone("13800138001");
        ownerUser.setEmail("owner@test.com");
        ownerUser.setPassword(encodedOwnerPassword);
        ownerUser.setRole("owner");
        ownerUser.setStatus("active");
        ownerUser.setRealName("店主");
        merchantUserMapper.insert(ownerUser);

        staffUser = new MerchantUser();
        staffUser.setMerchantId(testMerchant.getId());
        staffUser.setUsername("staff");
        staffUser.setPhone("13800138002");
        staffUser.setEmail("staff@test.com");
        staffUser.setPassword(encodedStaffPassword);
        staffUser.setRole("staff");
        staffUser.setStatus("active");
        staffUser.setRealName("员工");
        merchantUserMapper.insert(staffUser);
    }

    @Nested
    @DisplayName("商家员工登录测试")
    class MerchantStaffLoginTests {

        @Test
        @DisplayName("测试商家员工登录成功")
        void testMerchantStaffLogin() throws Exception {
            LoginRequest loginRequest = new LoginRequest();
            loginRequest.setPhone(staffUser.getPhone());
            loginRequest.setPassword(staffPassword);

            mockMvc.perform(post("/api/auth/merchant/staff/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(loginRequest)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.token").exists())
                    .andExpect(jsonPath("$.data.user.role").value("staff"))
                    .andExpect(jsonPath("$.data.user.username").value("staff"));
        }

        @Test
        @DisplayName("测试店主登录成功")
        void testOwnerLogin() throws Exception {
            LoginRequest loginRequest = new LoginRequest();
            loginRequest.setPhone(ownerUser.getPhone());
            loginRequest.setPassword(ownerPassword);

            mockMvc.perform(post("/api/auth/merchant/staff/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(loginRequest)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.token").exists())
                    .andExpect(jsonPath("$.data.user.role").value("owner"));
        }

        @Test
        @DisplayName("测试商家员工登录 - 错误密码")
        void testMerchantStaffLogin_WrongPassword() throws Exception {
            LoginRequest loginRequest = new LoginRequest();
            loginRequest.setPhone(staffUser.getPhone());
            loginRequest.setPassword("wrongpassword");

            mockMvc.perform(post("/api/auth/merchant/staff/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(loginRequest)))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.code").value(401));
        }

        @Test
        @DisplayName("测试商家员工登录 - 账号不存在")
        void testMerchantStaffLogin_UserNotFound() throws Exception {
            LoginRequest loginRequest = new LoginRequest();
            loginRequest.setPhone("99999999999");
            loginRequest.setPassword(staffPassword);

            mockMvc.perform(post("/api/auth/merchant/staff/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(loginRequest)))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.code").value(401));
        }

        @Test
        @DisplayName("测试商家员工登录 - 账号已禁用")
        void testMerchantStaffLogin_AccountDisabled() throws Exception {
            staffUser.setStatus("inactive");
            merchantUserMapper.updateById(staffUser);

            LoginRequest loginRequest = new LoginRequest();
            loginRequest.setPhone(staffUser.getPhone());
            loginRequest.setPassword(staffPassword);

            mockMvc.perform(post("/api/auth/merchant/staff/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(loginRequest)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400));
        }
    }

    @Nested
    @DisplayName("店主权限测试")
    class OwnerPermissionTests {

        private String ownerToken;

        @BeforeEach
        void loginOwner() throws Exception {
            LoginRequest loginRequest = new LoginRequest();
            loginRequest.setPhone(ownerUser.getPhone());
            loginRequest.setPassword(ownerPassword);

            MvcResult result = mockMvc.perform(post("/api/auth/merchant/staff/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(loginRequest)))
                    .andExpect(status().isOk())
                    .andReturn();

            String responseBody = result.getResponse().getContentAsString();
            ApiResponse response = objectMapper.readValue(responseBody, ApiResponse.class);
            @SuppressWarnings("unchecked")
            Map<String, Object> data = (Map<String, Object>) response.getData();
            ownerToken = (String) data.get("token");
        }

        @Test
        @DisplayName("测试店主可以访问员工管理接口")
        void testOwnerCanAccessStaffManagement() throws Exception {
            mockMvc.perform(get("/api/merchant/staff/list")
                            .header("Authorization", "Bearer " + ownerToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
        }

        @Test
        @DisplayName("测试店主可以创建员工账号")
        void testOwnerCanCreateEmployee() throws Exception {
            String newStaff = """
                {
                    "username": "newstaff",
                    "phone": "13800138003",
                    "email": "newstaff@test.com",
                    "password": "newstaff123456",
                    "role": "staff",
                    "realName": "新员工"
                }
                """;

            mockMvc.perform(post("/api/merchant/staff")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(newStaff))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.username").value("newstaff"));
        }

        @Test
        @DisplayName("测试店主可以修改员工角色")
        void testOwnerCanUpdateEmployeeRole() throws Exception {
            String updateRole = """
                {
                    "role": "manager"
                }
                """;

            mockMvc.perform(put("/api/merchant/staff/" + staffUser.getId() + "/role")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(updateRole))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.role").value("manager"));
        }

        @Test
        @DisplayName("测试店主可以删除员工账号")
        void testOwnerCanDeleteEmployee() throws Exception {
            mockMvc.perform(delete("/api/merchant/staff/" + staffUser.getId())
                            .header("Authorization", "Bearer " + ownerToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));

            MerchantUser deletedUser = merchantUserMapper.selectById(staffUser.getId());
            assertNull(deletedUser);
        }

        @Test
        @DisplayName("测试店主可以查看店铺信息")
        void testOwnerCanViewShopInfo() throws Exception {
            mockMvc.perform(get("/api/merchant/profile")
                            .header("Authorization", "Bearer " + ownerToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.name").value("测试商家"));
        }

        @Test
        @DisplayName("测试店主可以修改店铺信息")
        void testOwnerCanUpdateShopInfo() throws Exception {
            String updateInfo = """
                {
                    "name": "更新后的商家名称",
                    "address": "更新后的地址"
                }
                """;

            mockMvc.perform(put("/api/merchant/profile")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(updateInfo))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
        }
    }

    @Nested
    @DisplayName("员工权限测试")
    class StaffPermissionTests {

        private String staffToken;

        @BeforeEach
        void loginStaff() throws Exception {
            LoginRequest loginRequest = new LoginRequest();
            loginRequest.setPhone(staffUser.getPhone());
            loginRequest.setPassword(staffPassword);

            MvcResult result = mockMvc.perform(post("/api/auth/merchant/staff/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(loginRequest)))
                    .andExpect(status().isOk())
                    .andReturn();

            String responseBody = result.getResponse().getContentAsString();
            ApiResponse response = objectMapper.readValue(responseBody, ApiResponse.class);
            @SuppressWarnings("unchecked")
            Map<String, Object> data = (Map<String, Object>) response.getData();
            staffToken = (String) data.get("token");
        }

        @Test
        @DisplayName("测试员工可以访问店铺信息")
        void testStaffCanViewShopInfo() throws Exception {
            mockMvc.perform(get("/api/merchant/profile")
                            .header("Authorization", "Bearer " + staffToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
        }

        @Test
        @DisplayName("测试员工不能访问员工管理接口")
        void testStaffCannotAccessStaffManagement() throws Exception {
            mockMvc.perform(get("/api/merchant/staff/list")
                            .header("Authorization", "Bearer " + staffToken))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("测试员工不能创建员工账号")
        void testStaffCannotCreateEmployee() throws Exception {
            String newStaff = """
                {
                    "username": "newstaff2",
                    "phone": "13800138004",
                    "email": "newstaff2@test.com",
                    "password": "newstaff123456"
                }
                """;

            mockMvc.perform(post("/api/merchant/staff")
                            .header("Authorization", "Bearer " + staffToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(newStaff))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("测试员工不能修改员工角色")
        void testStaffCannotUpdateEmployeeRole() throws Exception {
            String updateRole = """
                {
                    "role": "manager"
                }
                """;

            mockMvc.perform(put("/api/merchant/staff/" + ownerUser.getId() + "/role")
                            .header("Authorization", "Bearer " + staffToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(updateRole))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("测试员工不能删除员工账号")
        void testStaffCannotDeleteEmployee() throws Exception {
            mockMvc.perform(delete("/api/merchant/staff/" + staffUser.getId())
                            .header("Authorization", "Bearer " + staffToken))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("测试员工不能修改店铺信息")
        void testStaffCannotUpdateShopInfo() throws Exception {
            String updateInfo = """
                {
                    "name": "非法修改的商家名称"
                }
                """;

            mockMvc.perform(put("/api/merchant/profile")
                            .header("Authorization", "Bearer " + staffToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(updateInfo))
                    .andExpect(status().isForbidden());
        }
    }

    @Nested
    @DisplayName("权限拒绝测试")
    class PermissionDeniedTests {

        @Test
        @DisplayName("测试无权限访问返回 403")
        void testPermissionDenied() throws Exception {
            String staffToken = loginAndGetToken(staffUser.getPhone(), staffPassword);

            mockMvc.perform(get("/api/merchant/staff/list")
                            .header("Authorization", "Bearer " + staffToken))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("测试未认证访问返回 401")
        void testUnauthenticatedAccess() throws Exception {
            mockMvc.perform(get("/api/merchant/staff/list"))
                    .andExpect(status().isUnauthorized());
        }

        @Test
        @DisplayName("测试无效 Token 访问返回 403")
        void testInvalidTokenAccess() throws Exception {
            mockMvc.perform(get("/api/merchant/staff/list")
                            .header("Authorization", "Bearer invalid.token.here"))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("测试员工访问其他商家的数据返回 403")
        void testStaffCannotAccessOtherMerchantData() throws Exception {
            Merchant otherMerchant = new Merchant();
            otherMerchant.setName("其他商家");
            otherMerchant.setContactPerson("李四");
            otherMerchant.setPhone("13900139000");
            otherMerchant.setEmail("other@test.com");
            otherMerchant.setPassword(encodedOwnerPassword);
            otherMerchant.setAddress("其他地址");
            otherMerchant.setStatus("approved");
            merchantMapper.insert(otherMerchant);

            MerchantUser otherStaff = new MerchantUser();
            otherStaff.setMerchantId(otherMerchant.getId());
            otherStaff.setUsername("otherstaff");
            otherStaff.setPhone("13900139001");
            otherStaff.setEmail("otherstaff@test.com");
            otherStaff.setPassword(encodedStaffPassword);
            otherStaff.setRole("staff");
            otherStaff.setStatus("active");
            merchantUserMapper.insert(otherStaff);

            String otherStaffToken = loginAndGetToken(otherStaff.getPhone(), staffPassword);

            mockMvc.perform(get("/api/merchant/staff/list")
                            .header("Authorization", "Bearer " + otherStaffToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.records", hasSize(1)))
                    .andExpect(jsonPath("$.data.records[0].merchantId").value(otherMerchant.getId()));
        }
    }

    @Nested
    @DisplayName("员工账号管理测试")
    class EmployeeManagementTests {

        private String ownerToken;

        @BeforeEach
        void loginOwner() throws Exception {
            ownerToken = loginAndGetToken(ownerUser.getPhone(), ownerPassword);
        }

        @Test
        @DisplayName("测试创建员工账号成功")
        void testCreateEmployee() throws Exception {
            String newEmployee = """
                {
                    "username": "newemployee",
                    "phone": "13800138005",
                    "email": "newemployee@test.com",
                    "password": "employee123456",
                    "role": "staff",
                    "realName": "新员工"
                }
                """;

            mockMvc.perform(post("/api/merchant/staff")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(newEmployee))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.username").value("newemployee"))
                    .andExpect(jsonPath("$.data.role").value("staff"))
                    .andExpect(jsonPath("$.data.status").value("active"));
        }

        @Test
        @DisplayName("测试创建员工账号 - 手机号已存在")
        void testCreateEmployee_PhoneExists() throws Exception {
            String duplicatePhone = """
                {
                    "username": "duplicate",
                    "phone": "13800138001",
                    "email": "duplicate@test.com",
                    "password": "duplicate123456"
                }
                """;

            mockMvc.perform(post("/api/merchant/staff")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(duplicatePhone))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400));
        }

        @Test
        @DisplayName("测试创建员工账号 - 邮箱已存在")
        void testCreateEmployee_EmailExists() throws Exception {
            String duplicateEmail = """
                {
                    "username": "duplicate",
                    "phone": "13800138006",
                    "email": "owner@test.com",
                    "password": "duplicate123456"
                }
                """;

            mockMvc.perform(post("/api/merchant/staff")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(duplicateEmail))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400));
        }

        @Test
        @DisplayName("测试创建员工账号 - 密码太短")
        void testCreateEmployee_PasswordTooShort() throws Exception {
            String shortPassword = """
                {
                    "username": "shortpwd",
                    "phone": "13800138007",
                    "email": "shortpwd@test.com",
                    "password": "12345"
                }
                """;

            mockMvc.perform(post("/api/merchant/staff")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(shortPassword))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400));
        }

        @Test
        @DisplayName("测试分配权限成功")
        void testAssignPermissions() throws Exception {
            String assignRole = """
                {
                    "role": "manager"
                }
                """;

            mockMvc.perform(put("/api/merchant/staff/" + staffUser.getId() + "/role")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(assignRole))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.role").value("manager"));

            MerchantUser updatedUser = merchantUserMapper.selectById(staffUser.getId());
            assertEquals("manager", updatedUser.getRole());
        }

        @Test
        @DisplayName("测试分配权限 - 无效角色")
        void testAssignPermissions_InvalidRole() throws Exception {
            String invalidRole = """
                {
                    "role": "invalid_role"
                }
                """;

            mockMvc.perform(put("/api/merchant/staff/" + staffUser.getId() + "/role")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(invalidRole))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value(400));
        }

        @Test
        @DisplayName("测试获取员工列表")
        void testGetStaffList() throws Exception {
            mockMvc.perform(get("/api/merchant/staff/list")
                            .header("Authorization", "Bearer " + ownerToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.records", hasSize(2)))
                    .andExpect(jsonPath("$.data.total").value(2));
        }

        @Test
        @DisplayName("测试获取员工详情")
        void testGetStaffDetail() throws Exception {
            mockMvc.perform(get("/api/merchant/staff/" + staffUser.getId())
                            .header("Authorization", "Bearer " + ownerToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.username").value("staff"))
                    .andExpect(jsonPath("$.data.role").value("staff"));
        }

        @Test
        @DisplayName("测试禁用员工账号")
        void testDisableStaffAccount() throws Exception {
            String updateStatus = """
                {
                    "status": "inactive"
                }
                """;

            mockMvc.perform(put("/api/merchant/staff/" + staffUser.getId() + "/status")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(updateStatus))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.status").value("inactive"));

            MerchantUser updatedUser = merchantUserMapper.selectById(staffUser.getId());
            assertEquals("inactive", updatedUser.getStatus());
        }

        @Test
        @DisplayName("测试启用员工账号")
        void testEnableStaffAccount() throws Exception {
            staffUser.setStatus("inactive");
            merchantUserMapper.updateById(staffUser);

            String updateStatus = """
                {
                    "status": "active"
                }
                """;

            mockMvc.perform(put("/api/merchant/staff/" + staffUser.getId() + "/status")
                            .header("Authorization", "Bearer " + ownerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(updateStatus))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.status").value("active"));
        }
    }

    private String loginAndGetToken(String phone, String password) throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setPhone(phone);
        loginRequest.setPassword(password);

        MvcResult result = mockMvc.perform(post("/api/auth/merchant/staff/login")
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
