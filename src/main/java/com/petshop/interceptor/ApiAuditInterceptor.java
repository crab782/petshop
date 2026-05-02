package com.petshop.interceptor;

import com.petshop.service.audit.ApiAuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.ModelAndView;

import java.time.LocalDateTime;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class ApiAuditInterceptor implements HandlerInterceptor {

    private final ApiAuditService apiAuditService;

    private static final String START_TIME_ATTRIBUTE = "apiStartTime";
    private static final String REQUEST_ID_ATTRIBUTE = "apiRequestId";

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String requestId = generateRequestId();
        request.setAttribute(REQUEST_ID_ATTRIBUTE, requestId);
        request.setAttribute(START_TIME_ATTRIBUTE, System.currentTimeMillis());

        log.debug("API Request Started - ID: {}, Method: {}, URI: {}", 
                requestId, request.getMethod(), request.getRequestURI());

        return true;
    }

    @Override
    public void postHandle(HttpServletRequest request, HttpServletResponse response, Object handler, ModelAndView modelAndView) throws Exception {
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        Long startTime = (Long) request.getAttribute(START_TIME_ATTRIBUTE);
        String requestId = (String) request.getAttribute(REQUEST_ID_ATTRIBUTE);

        long duration = startTime != null ? System.currentTimeMillis() - startTime : 0;

        logApiAccess(request, response, duration, ex);

        log.debug("API Request Completed - ID: {}, Status: {}, Duration: {}ms", 
                requestId, response.getStatus(), duration);
    }

    private void logApiAccess(HttpServletRequest request, HttpServletResponse response, 
                               long duration, Exception ex) {
        try {
            String accessKey = request.getHeader("X-Access-Key");
            String apiPath = request.getRequestURI();
            String method = request.getMethod();
            Integer statusCode = response.getStatus();
            String ipAddress = getClientIpAddress(request);

            apiAuditService.logApiAccess(
                    accessKey != null ? accessKey : "anonymous",
                    apiPath,
                    method,
                    statusCode,
                    duration,
                    ipAddress
            );
        } catch (Exception e) {
            log.error("Failed to log API access", e);
        }
    }

    private String getClientIpAddress(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("HTTP_CLIENT_IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("HTTP_X_FORWARDED_FOR");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }

    private String generateRequestId() {
        return "req_" + System.currentTimeMillis() + "_" + (int)(Math.random() * 10000);
    }
}
