package com.petshop.integration;

import com.petshop.base.AbstractIntegrationTest;
import com.petshop.dto.LoginRequest;
import com.petshop.dto.RegisterRequest;
import com.petshop.entity.User;
import com.petshop.mapper.UserMapper;
import com.petshop.service.AuthService;
import com.petshop.service.UserService;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@DisplayName("用户认证集成测试")
class UserAuthenticationIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @Autowired
    private UserService userService;

    @Autowired
    private AuthService authService;

    @Autowired
    private UserMapper userMapper;

    private static String authToken;
    private static Integer testUserId;

    @BeforeEach
    void setup() {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @Test
    @Order(1)
    @DisplayName("完整流程：注册 -> 登录 -> 访问受保护资源 -> 登出")
    void testCompleteAuthenticationFlow() throws Exception {
        RegisterRequest registerRequest = new RegisterRequest();
        registerRequest.setUsername("integrationtest");
        registerRequest.setEmail("integration@test.com");
        registerRequest.setPassword("password123");
        registerRequest.setPhone("13800138000");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"integrationtest\",\"email\":\"integration@test.com\",\"password\":\"password123\",\"phone\":\"13800138000\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value("integrationtest"));

        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("integrationtest");
        loginRequest.setPassword("password123");

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"integrationtest\",\"password\":\"password123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token").exists())
                .andReturn();

        String response = loginResult.getResponse().getContentAsString();
        authToken = extractToken(response);
        assertThat(authToken).isNotNull();

        mockMvc.perform(get("/api/users/profile")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value("integrationtest"));

        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/users/profile")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @Order(2)
    @DisplayName("测试：重复注册失败")
    void testDuplicateRegistration() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"integrationtest\",\"email\":\"integration@test.com\",\"password\":\"password123\",\"phone\":\"13800138000\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @Order(3)
    @DisplayName("测试：错误密码登录失败")
    void testLoginWithWrongPassword() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"integrationtest\",\"password\":\"wrongpassword\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @Order(4)
    @DisplayName("测试：无Token访问受保护资源")
    void testAccessProtectedResourceWithoutToken() throws Exception {
        mockMvc.perform(get("/api/users/profile"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @Order(5)
    @DisplayName("测试：无效Token访问受保护资源")
    void testAccessProtectedResourceWithInvalidToken() throws Exception {
        mockMvc.perform(get("/api/users/profile")
                        .header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @Order(6)
    @DisplayName("测试：Token刷新")
    void testTokenRefresh() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("integrationtest");
        loginRequest.setPassword("password123");

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"integrationtest\",\"password\":\"password123\"}"))
                .andExpect(status().isOk())
                .andReturn();

        String oldToken = extractToken(loginResult.getResponse().getContentAsString());

        MvcResult refreshResult = mockMvc.perform(post("/api/auth/refresh")
                        .header("Authorization", "Bearer " + oldToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token").exists())
                .andReturn();

        String newToken = extractToken(refreshResult.getResponse().getContentAsString());
        assertThat(newToken).isNotNull();
        assertThat(newToken).isNotEqualTo(oldToken);
    }

    @Test
    @Order(7)
    @DisplayName("测试：密码重置流程")
    void testPasswordResetFlow() throws Exception {
        mockMvc.perform(post("/api/auth/reset-password/request")
                        .param("email", "integration@test.com"))
                .andExpect(status().isOk());
    }

    @Test
    @Order(8)
    @DisplayName("测试：用户信息更新")
    void testUpdateUserProfile() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("integrationtest");
        loginRequest.setPassword("password123");

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"integrationtest\",\"password\":\"password123\"}"))
                .andExpect(status().isOk())
                .andReturn();

        String token = extractToken(loginResult.getResponse().getContentAsString());

        mockMvc.perform(put("/api/users/profile")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"13900139000\",\"avatar\":\"https://example.com/avatar.jpg\"}"))
                .andExpect(status().isOk());
    }

    @Test
    @Order(9)
    @DisplayName("测试：用户删除")
    void testDeleteUser() throws Exception {
        User user = userService.findByEmail("integration@test.com");
        assertThat(user).isNotNull();

        mockMvc.perform(delete("/api/users/" + user.getId())
                        .header("Authorization", "Bearer " + getAdminToken()))
                .andExpect(status().isOk());

        User deletedUser = userService.findById(user.getId());
        assertThat(deletedUser).isNull();
    }

    private String extractToken(String response) {
        int start = response.indexOf("\"token\":\"") + 9;
        int end = response.indexOf("\"", start);
        return response.substring(start, end);
    }

    private String getAdminToken() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"admin123\"}"))
                .andReturn();
        return extractToken(loginResult.getResponse().getContentAsString());
    }
}
