package com.petshop.controller;

import com.petshop.base.AbstractControllerTest;
import com.petshop.dto.LoginRequest;
import com.petshop.dto.RegisterRequest;
import com.petshop.entity.User;
import com.petshop.service.AuthService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("AuthController 集成测试")
class AuthControllerTest extends AbstractControllerTest {

    @MockBean
    private AuthService authService;

    private static final String BASE_URL = "/api/auth";

    @Nested
    @DisplayName("用户注册测试")
    class RegisterTests {

        @Test
        @DisplayName("正常注册用户")
        void testRegister_Success() throws Exception {
            RegisterRequest request = new RegisterRequest();
            request.setUsername("testuser");
            request.setEmail("test@example.com");
            request.setPassword("password123");
            request.setPhone("13800138000");

            User mockUser = new User();
            mockUser.setId(1);
            mockUser.setUsername("testuser");
            mockUser.setEmail("test@example.com");

            when(authService.register(any(RegisterRequest.class))).thenReturn(mockUser);

            mockMvc.perform(post(BASE_URL + "/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.username").value("testuser"))
                    .andExpect(jsonPath("$.data.email").value("test@example.com"));

            verify(authService, times(1)).register(any(RegisterRequest.class));
        }

        @Test
        @DisplayName("注册 - 用户名已存在")
        void testRegister_UsernameExists() throws Exception {
            RegisterRequest request = new RegisterRequest();
            request.setUsername("existinguser");
            request.setEmail("test@example.com");
            request.setPassword("password123");

            when(authService.register(any(RegisterRequest.class)))
                    .thenThrow(new RuntimeException("用户名已存在"));

            mockMvc.perform(post(BASE_URL + "/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest());

            verify(authService, times(1)).register(any(RegisterRequest.class));
        }

        @Test
        @DisplayName("注册 - 邮箱已存在")
        void testRegister_EmailExists() throws Exception {
            RegisterRequest request = new RegisterRequest();
            request.setUsername("testuser");
            request.setEmail("existing@example.com");
            request.setPassword("password123");

            when(authService.register(any(RegisterRequest.class)))
                    .thenThrow(new RuntimeException("邮箱已存在"));

            mockMvc.perform(post(BASE_URL + "/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest());

            verify(authService, times(1)).register(any(RegisterRequest.class));
        }

        @Test
        @DisplayName("注册 - 参数验证失败")
        void testRegister_ValidationFailed() throws Exception {
            RegisterRequest request = new RegisterRequest();
            request.setUsername("");
            request.setEmail("invalid-email");
            request.setPassword("");

            mockMvc.perform(post(BASE_URL + "/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest());

            verify(authService, never()).register(any(RegisterRequest.class));
        }
    }

    @Nested
    @DisplayName("用户登录测试")
    class LoginTests {

        @Test
        @DisplayName("正常登录")
        void testLogin_Success() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setUsername("testuser");
            request.setPassword("password123");

            String mockToken = "mock-jwt-token";

            when(authService.login(any(LoginRequest.class))).thenReturn(mockToken);

            mockMvc.perform(post(BASE_URL + "/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.token").value(mockToken));

            verify(authService, times(1)).login(any(LoginRequest.class));
        }

        @Test
        @DisplayName("登录 - 用户名或密码错误")
        void testLogin_InvalidCredentials() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setUsername("testuser");
            request.setPassword("wrongpassword");

            when(authService.login(any(LoginRequest.class)))
                    .thenThrow(new RuntimeException("用户名或密码错误"));

            mockMvc.perform(post(BASE_URL + "/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isUnauthorized());

            verify(authService, times(1)).login(any(LoginRequest.class));
        }

        @Test
        @DisplayName("登录 - 用户不存在")
        void testLogin_UserNotFound() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setUsername("nonexistent");
            request.setPassword("password123");

            when(authService.login(any(LoginRequest.class)))
                    .thenThrow(new RuntimeException("用户不存在"));

            mockMvc.perform(post(BASE_URL + "/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isUnauthorized());

            verify(authService, times(1)).login(any(LoginRequest.class));
        }

        @Test
        @DisplayName("登录 - 参数验证失败")
        void testLogin_ValidationFailed() throws Exception {
            LoginRequest request = new LoginRequest();
            request.setUsername("");
            request.setPassword("");

            mockMvc.perform(post(BASE_URL + "/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(request)))
                    .andExpect(status().isBadRequest());

            verify(authService, never()).login(any(LoginRequest.class));
        }
    }

    @Nested
    @DisplayName("用户登出测试")
    class LogoutTests {

        @Test
        @DisplayName("正常登出")
        void testLogout_Success() throws Exception {
            doNothing().when(authService).logout(anyString());

            mockMvc.perform(post(BASE_URL + "/logout")
                            .header("Authorization", "Bearer mock-token"))
                    .andExpect(status().isOk());

            verify(authService, times(1)).logout(anyString());
        }

        @Test
        @DisplayName("登出 - 无Token")
        void testLogout_NoToken() throws Exception {
            mockMvc.perform(post(BASE_URL + "/logout"))
                    .andExpect(status().isUnauthorized());

            verify(authService, never()).logout(anyString());
        }
    }

    @Nested
    @DisplayName("Token刷新测试")
    class RefreshTokenTests {

        @Test
        @DisplayName("刷新Token - 成功")
        void testRefreshToken_Success() throws Exception {
            String oldToken = "old-token";
            String newToken = "new-token";

            when(authService.refreshToken(oldToken)).thenReturn(newToken);

            mockMvc.perform(post(BASE_URL + "/refresh")
                            .header("Authorization", "Bearer " + oldToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.token").value(newToken));

            verify(authService, times(1)).refreshToken(oldToken);
        }

        @Test
        @DisplayName("刷新Token - Token无效")
        void testRefreshToken_InvalidToken() throws Exception {
            String invalidToken = "invalid-token";

            when(authService.refreshToken(invalidToken))
                    .thenThrow(new RuntimeException("Token无效"));

            mockMvc.perform(post(BASE_URL + "/refresh")
                            .header("Authorization", "Bearer " + invalidToken))
                    .andExpect(status().isUnauthorized());

            verify(authService, times(1)).refreshToken(invalidToken);
        }

        @Test
        @DisplayName("刷新Token - Token过期")
        void testRefreshToken_ExpiredToken() throws Exception {
            String expiredToken = "expired-token";

            when(authService.refreshToken(expiredToken))
                    .thenThrow(new RuntimeException("Token已过期"));

            mockMvc.perform(post(BASE_URL + "/refresh")
                            .header("Authorization", "Bearer " + expiredToken))
                    .andExpect(status().isUnauthorized());

            verify(authService, times(1)).refreshToken(expiredToken);
        }
    }

    @Nested
    @DisplayName("密码重置测试")
    class ResetPasswordTests {

        @Test
        @DisplayName("请求重置密码 - 成功")
        void testRequestResetPassword_Success() throws Exception {
            String email = "test@example.com";

            doNothing().when(authService).requestResetPassword(email);

            mockMvc.perform(post(BASE_URL + "/reset-password/request")
                            .param("email", email))
                    .andExpect(status().isOk());

            verify(authService, times(1)).requestResetPassword(email);
        }

        @Test
        @DisplayName("请求重置密码 - 邮箱不存在")
        void testRequestResetPassword_EmailNotFound() throws Exception {
            String email = "nonexistent@example.com";

            doThrow(new RuntimeException("邮箱不存在"))
                    .when(authService).requestResetPassword(email);

            mockMvc.perform(post(BASE_URL + "/reset-password/request")
                            .param("email", email))
                    .andExpect(status().isBadRequest());

            verify(authService, times(1)).requestResetPassword(email);
        }

        @Test
        @DisplayName("重置密码 - 成功")
        void testResetPassword_Success() throws Exception {
            String token = "reset-token";
            String newPassword = "newPassword123";

            doNothing().when(authService).resetPassword(token, newPassword);

            mockMvc.perform(post(BASE_URL + "/reset-password")
                            .param("token", token)
                            .param("newPassword", newPassword))
                    .andExpect(status().isOk());

            verify(authService, times(1)).resetPassword(token, newPassword);
        }

        @Test
        @DisplayName("重置密码 - Token无效")
        void testResetPassword_InvalidToken() throws Exception {
            String invalidToken = "invalid-token";
            String newPassword = "newPassword123";

            doThrow(new RuntimeException("Token无效或已过期"))
                    .when(authService).resetPassword(invalidToken, newPassword);

            mockMvc.perform(post(BASE_URL + "/reset-password")
                            .param("token", invalidToken)
                            .param("newPassword", newPassword))
                    .andExpect(status().isBadRequest());

            verify(authService, times(1)).resetPassword(invalidToken, newPassword);
        }
    }
}
