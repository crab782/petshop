package com.petshop.security.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.api.ApiKey;
import com.petshop.service.api.ApiKeyService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

/**
 * API 认证过滤器
 * 验证 API 请求中的 Access Key 和 Secret Key
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ApiAuthenticationFilter extends OncePerRequestFilter {

    private final ApiKeyService apiKeyService;
    private final ObjectMapper objectMapper;

    private static final String AUTHORIZATION_HEADER = "Authorization";
    private static final String ACCESS_KEY_HEADER = "X-API-Key";
    private static final String SIGNATURE_HEADER = "X-API-Signature";
    private static final String TIMESTAMP_HEADER = "X-API-Timestamp";
    private static final String NONCE_HEADER = "X-API-Nonce";
    private static final String BEARER_PREFIX = "Bearer ";

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                     FilterChain filterChain) throws ServletException, IOException {
        
        String requestURI = request.getRequestURI();
        
        if (isExcluded(requestURI)) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            String accessKey = extractAccessKey(request);
            String secretKey = extractSecretKey(request);

            if (accessKey == null || accessKey.isEmpty()) {
                accessKey = request.getParameter("access_key");
            }
            if (secretKey == null || secretKey.isEmpty()) {
                secretKey = request.getParameter("secret_key");
            }

            if (accessKey != null && !accessKey.isEmpty()) {
                ApiKey apiKey = apiKeyService.getApiKeyByAccessKey(accessKey);
                
                if (apiKey == null) {
                    throw new BadCredentialsException("无效的 Access Key");
                }

                if (!"active".equals(apiKey.getStatus())) {
                    throw new BadCredentialsException("API 密钥已禁用");
                }

                if (apiKey.getExpiresAt() != null && apiKey.getExpiresAt().isBefore(java.time.LocalDateTime.now())) {
                    throw new BadCredentialsException("API 密钥已过期");
                }

                if (secretKey != null && !secretKey.isEmpty()) {
                    if (!apiKeyService.validateApiKey(accessKey, secretKey)) {
                        throw new BadCredentialsException("无效的 Secret Key");
                    }
                }

                request.setAttribute("API_KEY", apiKey);
                request.setAttribute("APP_ID", apiKey.getAppId());
            }

            filterChain.doFilter(request, response);
        } catch (BadCredentialsException e) {
            log.warn("API 认证失败：{}", e.getMessage());
            sendErrorResponse(response, HttpServletResponse.SC_UNAUTHORIZED, e.getMessage());
        } catch (Exception e) {
            log.error("API 认证处理异常", e);
            sendErrorResponse(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "认证服务异常");
        }
    }

    private String extractAccessKey(HttpServletRequest request) {
        String authHeader = request.getHeader(AUTHORIZATION_HEADER);
        if (authHeader != null && authHeader.startsWith(BEARER_PREFIX)) {
            String token = authHeader.substring(BEARER_PREFIX.length());
            int colonIndex = token.indexOf(':');
            if (colonIndex > 0) {
                return token.substring(0, colonIndex);
            }
        }
        return request.getHeader(ACCESS_KEY_HEADER);
    }

    private String extractSecretKey(HttpServletRequest request) {
        String authHeader = request.getHeader(AUTHORIZATION_HEADER);
        if (authHeader != null && authHeader.startsWith(BEARER_PREFIX)) {
            String token = authHeader.substring(BEARER_PREFIX.length());
            int colonIndex = token.indexOf(':');
            if (colonIndex > 0 && colonIndex < token.length() - 1) {
                return token.substring(colonIndex + 1);
            }
        }
        return request.getHeader(SIGNATURE_HEADER);
    }

    private boolean isExcluded(String requestURI) {
        return requestURI.startsWith("/api/v1/auth/") ||
               requestURI.startsWith("/swagger") ||
               requestURI.startsWith("/v3/api-docs") ||
               requestURI.equals("/");
    }

    private void sendErrorResponse(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        
        ApiResponse<?> errorResponse = ApiResponse.error(status, message);
        String jsonResponse = objectMapper.writeValueAsString(errorResponse);
        
        response.getWriter().write(jsonResponse);
        response.getWriter().flush();
    }
}
