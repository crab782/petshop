package com.petshop.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * JWT代理服务 - 统一处理JWT令牌的生成、验证和解析
 * 使用子代理模式封装JWT处理逻辑，消除代码重复
 */
@Slf4j
@Service
public class JwtService {

    @Value("${jwt.secret:petshop-default-secret-key-for-jwt-token-generation-and-validation-must-be-at-least-256-bits}")
    private String jwtSecret;

    @Value("${jwt.expiration:86400000}")
    private long jwtExpiration;

    private SecretKey getSigningKey() {
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * 从Authentication生成JWT令牌
     */
    public String generateJwtToken(Authentication authentication) {
        UserDetails userPrincipal = (UserDetails) authentication.getPrincipal();
        return Jwts.builder()
                .subject(userPrincipal.getUsername())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * 从用户名生成JWT令牌
     */
    public String generateTokenFromUsername(String username) {
        return Jwts.builder()
                .subject(username)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * 为商家用户生成JWT令牌
     */
    public String generateTokenFromMerchantUser(String username, Integer merchantId, String role, List<String> permissions) {
        Claims claims = Jwts.claims().subject(username).build();
        claims.put("merchantId", merchantId);
        claims.put("role", role);
        claims.put("userType", "merchant");
        if (permissions != null && !permissions.isEmpty()) {
            claims.put("permissions", permissions);
        }
        return Jwts.builder()
                .claims(claims)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * 为普通用户生成JWT令牌
     */
    public String generateTokenFromUser(Integer userId, String username, String userType) {
        Claims claims = Jwts.claims().subject(username).build();
        claims.put("userId", userId);
        claims.put("userType", userType);
        return Jwts.builder()
                .claims(claims)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * 从User实体生成JWT令牌
     */
    public String generateJwtTokenFromUser(com.petshop.entity.User user) {
        Claims claims = Jwts.claims().subject(user.getPhone()).build();
        claims.put("userId", user.getId());
        claims.put("userType", "user");
        claims.put("role", "user");
        return Jwts.builder()
                .claims(claims)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * 刷新JWT令牌
     */
    public String refreshJwtToken(String refreshToken) {
        try {
            Claims claims = parseToken(refreshToken);
            String username = claims.getSubject();
            
            if (username == null) {
                throw new JwtException("Invalid refresh token - username is null");
            }
            
            return Jwts.builder()
                    .subject(username)
                    .issuedAt(new Date())
                    .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                    .signWith(getSigningKey())
                    .compact();
        } catch (Exception e) {
            log.error("Refresh JWT token failed: {}", e.getMessage());
            throw new JwtException("Refresh token failed", e);
        }
    }

    /**
     * 解析JWT令牌获取用户名
     */
    public String getUsernameFromToken(String token) {
        return parseToken(token).getSubject();
    }

    /**
     * 解析JWT令牌获取商家ID
     */
    public Integer getMerchantIdFromToken(String token) {
        return parseToken(token).get("merchantId", Integer.class);
    }

    /**
     * 解析JWT令牌获取用户类型
     */
    public String getUserTypeFromToken(String token) {
        return parseToken(token).get("userType", String.class);
    }

    /**
     * 解析JWT令牌获取角色
     */
    public String getRoleFromToken(String token) {
        return parseToken(token).get("role", String.class);
    }

    /**
     * 解析JWT令牌获取用户ID
     */
    public Long getUserIdFromToken(String token) {
        Claims claims = parseToken(token);
        Object userId = claims.get("userId");
        if (userId instanceof Integer) {
            return ((Integer) userId).longValue();
        }
        return claims.get("userId", Long.class);
    }

    /**
     * 解析JWT令牌获取权限列表
     */
    @SuppressWarnings("unchecked")
    public List<String> getPermissionsFromToken(String token) {
        return parseToken(token).get("permissions", List.class);
    }

    /**
     * 验证JWT令牌
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token);
            return !isTokenExpired(token);
        } catch (JwtException | IllegalArgumentException e) {
            log.warn("JWT validation failed: {}", e.getMessage());
            return false;
        }
    }

    /**
     * 验证JWT令牌是否与用户名匹配
     */
    public boolean validateToken(String token, String username) {
        final String extractedUsername = getUsernameFromToken(token);
        return extractedUsername.equals(username) && !isTokenExpired(token);
    }

    /**
     * 检查令牌是否过期
     */
    public boolean isTokenExpired(String token) {
        return parseToken(token).getExpiration().before(new Date());
    }

    /**
     * 获取令牌过期时间
     */
    public Date getExpiration(String token) {
        return parseToken(token).getExpiration();
    }

    /**
     * 解析令牌获取所有声明
     */
    private Claims parseToken(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * 生成带有自定义声明的令牌
     */
    public String generateTokenWithClaims(String username, Map<String, Object> customClaims) {
        Claims claims = Jwts.claims().subject(username).build();
        claims.putAll(customClaims);
        return Jwts.builder()
                .claims(claims)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey())
                .compact();
    }
}