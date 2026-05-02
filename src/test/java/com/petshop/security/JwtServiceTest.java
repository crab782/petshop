package com.petshop.security;

import com.petshop.entity.User;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Arrays;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * JwtService单元测试
 * 验证统一JWT代理服务的功能
 */
class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "jwtSecret", 
                "petshop-default-secret-key-for-jwt-token-generation-and-validation-must-be-at-least-256-bits");
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", 86400000L);
    }

    @Test
    @DisplayName("测试生成用户JWT令牌")
    void testGenerateTokenFromUser() {
        String token = jwtService.generateTokenFromUser(1, "testuser", "user");
        
        assertNotNull(token);
        assertTrue(token.length() > 0);
        
        String username = jwtService.getUsernameFromToken(token);
        assertEquals("testuser", username);
        
        Long userId = jwtService.getUserIdFromToken(token);
        assertEquals(1L, userId);
        
        String userType = jwtService.getUserTypeFromToken(token);
        assertEquals("user", userType);
    }

    @Test
    @DisplayName("测试生成商家JWT令牌")
    void testGenerateTokenFromMerchantUser() {
        List<String> permissions = Arrays.asList("read", "write");
        String token = jwtService.generateTokenFromMerchantUser("merchant1", 100, "admin", permissions);
        
        assertNotNull(token);
        
        String username = jwtService.getUsernameFromToken(token);
        assertEquals("merchant1", username);
        
        Integer merchantId = jwtService.getMerchantIdFromToken(token);
        assertEquals(100, merchantId);
        
        String role = jwtService.getRoleFromToken(token);
        assertEquals("admin", role);
        
        String userType = jwtService.getUserTypeFromToken(token);
        assertEquals("merchant", userType);
        
        List<String> tokenPermissions = jwtService.getPermissionsFromToken(token);
        assertEquals(permissions, tokenPermissions);
    }

    @Test
    @DisplayName("测试从User实体生成JWT令牌")
    void testGenerateJwtTokenFromUserEntity() {
        User user = new User();
        user.setId(1);
        user.setPhone("13800138000");
        
        String token = jwtService.generateJwtTokenFromUser(user);
        
        assertNotNull(token);
        
        String username = jwtService.getUsernameFromToken(token);
        assertEquals("13800138000", username);
        
        Long userId = jwtService.getUserIdFromToken(token);
        assertEquals(1L, userId);
        
        String userType = jwtService.getUserTypeFromToken(token);
        assertEquals("user", userType);
        
        String role = jwtService.getRoleFromToken(token);
        assertEquals("user", role);
    }

    @Test
    @DisplayName("测试令牌验证")
    void testValidateToken() {
        String token = jwtService.generateTokenFromUser(1, "testuser", "user");
        
        assertTrue(jwtService.validateToken(token));
        assertTrue(jwtService.validateToken(token, "testuser"));
        assertFalse(jwtService.validateToken(token, "wronguser"));
    }

    @Test
    @DisplayName("测试无效令牌验证")
    void testValidateInvalidToken() {
        assertFalse(jwtService.validateToken("invalid.token.string"));
    }

    @Test
    @DisplayName("测试令牌过期检查")
    void testIsTokenExpired() {
        String token = jwtService.generateTokenFromUser(1, "testuser", "user");
        assertFalse(jwtService.isTokenExpired(token));
    }

    @Test
    @DisplayName("测试获取令牌过期时间")
    void testGetExpiration() {
        String token = jwtService.generateTokenFromUser(1, "testuser", "user");
        Date expiration = jwtService.getExpiration(token);
        
        assertNotNull(expiration);
        assertTrue(expiration.after(new Date()));
    }

    @Test
    @DisplayName("测试刷新JWT令牌")
    void testRefreshJwtToken() {
        String originalToken = jwtService.generateTokenFromUser(1, "testuser", "user");
        String refreshedToken = jwtService.refreshJwtToken(originalToken);
        
        assertNotNull(refreshedToken);
        assertNotEquals(originalToken, refreshedToken);
        
        String username = jwtService.getUsernameFromToken(refreshedToken);
        assertEquals("testuser", username);
    }

    @Test
    @DisplayName("测试刷新无效令牌抛出异常")
    void testRefreshInvalidTokenThrowsException() {
        assertThrows(JwtException.class, () -> jwtService.refreshJwtToken("invalid.token"));
    }

    @Test
    @DisplayName("测试生成带自定义声明的令牌")
    void testGenerateTokenWithClaims() {
        Map<String, Object> claims = new HashMap<>();
        claims.put("customKey", "customValue");
        claims.put("customNumber", 123);
        
        String token = jwtService.generateTokenWithClaims("testuser", claims);
        
        assertNotNull(token);
        
        String username = jwtService.getUsernameFromToken(token);
        assertEquals("testuser", username);
    }

    @Test
    @DisplayName("测试解析用户ID为Integer类型")
    void testGetUserIdFromTokenWithInteger() {
        String token = jwtService.generateTokenFromUser(1, "testuser", "user");
        Long userId = jwtService.getUserIdFromToken(token);
        
        assertEquals(1L, userId);
    }
}