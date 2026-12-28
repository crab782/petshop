package com.petshop.security;

import com.petshop.controller.api.AuthApiController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.LoginRequest;
import com.petshop.dto.LoginResponse;
import com.petshop.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("security 模块控制器单元测试")
class SecurityControllersTest {

    @Mock private AuthService authService;

    private AuthApiController controller;

    @BeforeEach
    void setUp() {
        controller = new AuthApiController();
        org.springframework.test.util.ReflectionTestUtils.setField(controller, "authService", authService);
    }

    @Nested
    @DisplayName("AuthApiController")
    class Tests {
        @Test
        @DisplayName("登录缺少手机号返回 400")
        void loginMissingPhone() {
            LoginRequest req = new LoginRequest();
            req.setPassword("123456");
            ResponseEntity<ApiResponse<LoginResponse>> response = controller.login(req);
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
            assertThat(response.getBody().getMessage()).isEqualTo("Phone number is required");
        }

        @Test
        @DisplayName("登出返回 success")
        void logout() {
            ResponseEntity<ApiResponse<Map<String, Boolean>>> response = controller.logout();
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(response.getBody().getData().get("success")).isTrue();
        }

        @Test
        @DisplayName("获取用户信息异常返回 401")
        void userinfoUnauthorized() {
            when(authService.getCurrentUser()).thenThrow(new RuntimeException("User not found"));
            ResponseEntity<ApiResponse<com.petshop.dto.UserDTO>> response = controller.getUserInfo();
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
            assertThat(response.getBody().getMessage()).isEqualTo("User not found");
        }
    }
}
