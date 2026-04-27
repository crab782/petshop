package com.petshop.interceptor;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.audit.AuditApiLog;
import com.petshop.service.audit.AuditApiLogService;
import com.petshop.service.audit.RateLimitService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.util.ContentCachingRequestWrapper;
import org.springframework.web.util.ContentCachingResponseWrapper;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * API 审计拦截器
 */
@Component
public class ApiAuditInterceptor implements HandlerInterceptor {

    private static final Logger logger = LoggerFactory.getLogger(ApiAuditInterceptor.class);

    @Autowired
    private AuditApiLogService auditApiLogService;

    @Autowired
    private RateLimitService rateLimitService;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        long startTime = System.currentTimeMillis();
        request.setAttribute("startTime", startTime);

        // 生成请求 ID
        String requestId = UUID.randomUUID().toString();
        request.setAttribute("requestId", requestId);

        // 包装请求以缓存内容
        ContentCachingRequestWrapper wrappedRequest = new ContentCachingRequestWrapper(request);

        // 限流检查
        String clientIp = getClientIp(wrappedRequest);
        String rateLimitKey = "api:" + wrappedRequest.getRequestURI() + ":ip:" + clientIp;

        // TODO: 从配置中获取限流参数
        if (!rateLimitService.checkRateLimit(rateLimitKey, 100, 60)) {
            // 超过限流阈值
            response.setStatus(429);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":429,\"message\":\"请求过于频繁，请稍后再试\"}");
            return false;
        }

        // 检查 IP 是否被封禁
        if (rateLimitService.isIpBlocked(clientIp)) {
            response.setStatus(403);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":403,\"message\":\"您的 IP 已被封禁\"}");
            return false;
        }

        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                                Object handler, Exception ex) throws Exception {
        long startTime = (Long) request.getAttribute("startTime");
        long executionTime = System.currentTimeMillis() - startTime;

        String requestId = (String) request.getAttribute("requestId");

        // 记录 API 日志
        try {
            AuditApiLog apiLog = new AuditApiLog();
            apiLog.setRequestId(requestId);
            apiLog.setRequestUrl(request.getRequestURI());
            apiLog.setRequestMethod(request.getMethod());
            apiLog.setResponseCode(response.getStatus());
            apiLog.setExecutionTime((int) executionTime);
            apiLog.setRequestTime(LocalDateTime.now());
            apiLog.setIpAddress(getClientIp(request));
            apiLog.setUserAgent(request.getHeader("User-Agent"));

            // TODO: 提取用户信息
            // apiLog.setUserId(...);
            // apiLog.setUserType(...);

            auditApiLogService.logApi(apiLog);
        } catch (Exception e) {
            logger.error("记录 API 日志失败：{}", e.getMessage(), e);
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("x-forwarded-for");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }
}
