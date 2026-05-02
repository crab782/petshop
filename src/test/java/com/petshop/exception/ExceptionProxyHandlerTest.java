package com.petshop.exception;

import com.petshop.dto.ApiResponse;
import com.petshop.security.JwtService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

/**
 * ExceptionProxyHandler单元测试
 * 验证统一异常处理代理层的功能
 */
class ExceptionProxyHandlerTest {

    @Mock
    private JwtService jwtService;

    @Mock
    private HttpServletRequest request;

    @InjectMocks
    private ExceptionProxyHandler exceptionProxyHandler;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        when(request.getMethod()).thenReturn("GET");
        when(request.getRequestURI()).thenReturn("/api/test");
        when(request.getHeader("User-Agent")).thenReturn("TestAgent");
        when(request.getRemoteAddr()).thenReturn("127.0.0.1");
    }

    @Test
    @DisplayName("测试处理ResourceNotFoundException")
    void testHandleResourceNotFoundException() {
        ResourceNotFoundException ex = new ResourceNotFoundException("Resource not found");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleResourceNotFoundException(ex, request);
        
        assertEquals(404, response.getStatusCode().value());
        assertEquals("Resource not found", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理BadRequestException")
    void testHandleBadRequestException() {
        BadRequestException ex = new BadRequestException("Bad request");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleBadRequestException(ex, request);
        
        assertEquals(400, response.getStatusCode().value());
        assertEquals("Bad request", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理UnauthorizedException")
    void testHandleUnauthorizedException() {
        UnauthorizedException ex = new UnauthorizedException("Unauthorized");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleUnauthorizedException(ex, request);
        
        assertEquals(401, response.getStatusCode().value());
        assertEquals("Unauthorized", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理PermissionDeniedException")
    void testHandlePermissionDeniedException() {
        PermissionDeniedException ex = new PermissionDeniedException("Permission denied");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handlePermissionDeniedException(ex, request);
        
        assertEquals(403, response.getStatusCode().value());
        assertEquals("Permission denied", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理AccessDeniedException")
    void testHandleAccessDeniedException() {
        AccessDeniedException ex = new AccessDeniedException("Access denied");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleAccessDeniedException(ex, request);
        
        assertEquals(403, response.getStatusCode().value());
        assertEquals("权限不足，无法访问该资源", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理BadCredentialsException")
    void testHandleBadCredentialsException() {
        BadCredentialsException ex = new BadCredentialsException("Bad credentials");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleBadCredentialsException(ex, request);
        
        assertEquals(401, response.getStatusCode().value());
        assertEquals("用户名或密码错误", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理UsernameNotFoundException")
    void testHandleUsernameNotFoundException() {
        UsernameNotFoundException ex = new UsernameNotFoundException("User not found");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleUsernameNotFoundException(ex, request);
        
        assertEquals(404, response.getStatusCode().value());
        assertEquals("User not found", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理AuthenticationException")
    void testHandleAuthenticationException() {
        AuthenticationException ex = new AuthenticationException("Authentication failed") {};
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleAuthenticationException(ex, request);
        
        assertEquals(401, response.getStatusCode().value());
        assertTrue(response.getBody().getMessage().contains("认证失败"));
    }

    @Test
    @DisplayName("测试处理JwtException")
    void testHandleJwtException() {
        JwtException ex = new JwtException("JWT error");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleJwtException(ex, request);
        
        assertEquals(401, response.getStatusCode().value());
        assertTrue(response.getBody().getMessage().contains("JWT令牌错误"));
    }

    @Test
    @DisplayName("测试处理BusinessException")
    void testHandleBusinessException() {
        BusinessException ex = new BusinessException("Business error");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleBusinessException(ex, request);
        
        assertEquals(400, response.getStatusCode().value());
        assertEquals("Business error", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理PaymentException")
    void testHandlePaymentException() {
        PaymentException ex = new PaymentException(400, "Payment error");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handlePaymentException(ex, request);
        
        assertEquals(400, response.getStatusCode().value());
        assertEquals("Payment error", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理ApiGatewayException")
    void testHandleApiGatewayException() {
        ApiGatewayException ex = new ApiGatewayException(503, "Service unavailable");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleApiGatewayException(ex, request);
        
        assertEquals(503, response.getStatusCode().value());
        assertEquals("Service unavailable", response.getBody().getMessage());
    }

    @Test
    @DisplayName("测试处理通用Exception")
    void testHandleGlobalException() {
        Exception ex = new Exception("Unexpected error");
        
        ResponseEntity<ApiResponse<Object>> response = exceptionProxyHandler.handleGlobalException(ex, request);
        
        assertEquals(500, response.getStatusCode().value());
        assertTrue(response.getBody().getMessage().contains("系统内部错误"));
    }
}