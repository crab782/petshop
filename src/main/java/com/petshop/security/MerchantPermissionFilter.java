package com.petshop.security;

import com.petshop.security.model.MerchantUserDetails;
import com.petshop.security.service.TokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * 商家权限验证过滤器
 * 从请求头中提取 JWT Token，验证用户身份并将用户信息存入 SecurityContext
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class MerchantPermissionFilter extends OncePerRequestFilter {
    
    private final TokenService tokenService;
    
    /**
     * 需要跳过认证的 URL 路径
     */
    private static final List<String> EXCLUDE_PATH_PREFIX = List.of(
            "/api/auth/",
            "/api/public/",
            "/swagger-ui/",
            "/v3/api-docs/",
            "/api/home",
            "/api/user/",
            "/error"
    );
    
    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {
        
        String requestURI = request.getRequestURI();
        
        if (shouldSkip(requestURI)) {
            log.debug("跳过认证：{}", requestURI);
            filterChain.doFilter(request, response);
            return;
        }
        
        try {
            String jwt = extractJwtFromRequest(request);
            
            if (StringUtils.hasText(jwt)) {
                Map<String, Object> claims = tokenService.validateToken(jwt);
                
                if (claims != null) {
                    MerchantUserDetails userDetails = buildUserDetailsFromClaims(claims);
                    
                    UsernamePasswordAuthenticationToken authentication = 
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );
                    
                    authentication.setDetails(userDetails);
                    
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    
                    log.debug("设置安全上下文 - 用户：{}, 角色：{}, 路径：{}", 
                            userDetails.getUsername(),
                            userDetails.getRole(),
                            requestURI);
                }
            }
            
            filterChain.doFilter(request, response);
            
        } catch (Exception e) {
            log.error("设置用户认证失败：{}", e.getMessage(), e);
            SecurityContextHolder.clearContext();
            filterChain.doFilter(request, response);
        }
    }
    
    /**
     * 判断是否应该跳过认证
     */
    private boolean shouldSkip(String requestURI) {
        return EXCLUDE_PATH_PREFIX.stream()
                .anyMatch(prefix -> requestURI.startsWith(prefix));
    }
    
    /**
     * 从请求中提取 JWT Token
     */
    private String extractJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        
        String token = request.getParameter("token");
        if (StringUtils.hasText(token)) {
            return token;
        }
        
        return null;
    }
    
    /**
     * 从 JWT Claims 中构建用户详情
     */
    private MerchantUserDetails buildUserDetailsFromClaims(Map<String, Object> claims) {
        Integer userId = (Integer) claims.get("userId");
        Integer merchantId = (Integer) claims.get("merchantId");
        String username = (String) claims.get("username");
        String role = (String) claims.get("role");
        
        @SuppressWarnings("unchecked")
        List<String> permissions = (List<String>) claims.get("permissions");
        
        MerchantUserDetails userDetails = new MerchantUserDetails();
        userDetails.setUserId(userId);
        userDetails.setMerchantId(merchantId);
        userDetails.setUsername(username);
        userDetails.setRole(role != null ? role : "staff");
        userDetails.setPermissions(permissions != null ? permissions : Collections.emptyList());
        
        return userDetails;
    }
    
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return shouldSkip(path);
    }
}
