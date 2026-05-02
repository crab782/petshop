package com.petshop.security.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.api.ApiCallLog;
import com.petshop.service.api.ApiCallLogService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * API 日志切面
 * 记录所有 API 调用的详细信息
 */
@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class ApiLogAspect {

    private final ApiCallLogService apiCallLogService;
    private final ObjectMapper objectMapper;

    @Pointcut("within(@org.springframework.web.bind.annotation.RestController *)")
    public void restControllerPointcut() {
    }

    @Around("restControllerPointcut()")
    public Object logApiCall(ProceedingJoinPoint joinPoint) throws Throwable {
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attributes == null) {
            return joinPoint.proceed();
        }

        HttpServletRequest request = attributes.getRequest();
        String requestURI = request.getRequestURI();
        
        if (isExcluded(requestURI)) {
            return joinPoint.proceed();
        }

        long startTime = System.currentTimeMillis();
        String requestId = generateRequestId();
        String accessKey = extractAccessKey(request);
        String clientIp = getClientIp(request);
        String userAgent = request.getHeader("User-Agent");
        String method = request.getMethod();
        String requestBody = extractRequestBody(joinPoint.getArgs());

        ApiCallLog apiCallLog = new ApiCallLog();
        apiCallLog.setRequestId(requestId);
        apiCallLog.setAccessKey(accessKey);
        apiCallLog.setRequestPath(requestURI);
        apiCallLog.setRequestMethod(method);
        apiCallLog.setClientIp(clientIp);
        apiCallLog.setUserAgent(userAgent);
        apiCallLog.setRequestParams(request.getQueryString());
        apiCallLog.setRequestBody(requestBody);
        apiCallLog.setCreatedAt(LocalDateTime.now());

        try {
            Object result = joinPoint.proceed();
            long duration = System.currentTimeMillis() - startTime;

            apiCallLog.setResponseTime(duration);
            apiCallLog.setResponseCode(200);
            apiCallLog.setResponseBody(objectMapper.writeValueAsString(result));

            saveLog(apiCallLog);

            log.info("API 调用成功 - RequestId: {}, Path: {}, Method: {}, Duration: {}ms, IP: {}", 
                    requestId, requestURI, method, duration, clientIp);

            return result;
        } catch (Exception e) {
            long duration = System.currentTimeMillis() - startTime;

            apiCallLog.setResponseTime(duration);
            apiCallLog.setResponseCode(500);
            apiCallLog.setErrorMessage(e.getMessage());

            saveLog(apiCallLog);

            log.error("API 调用失败 - RequestId: {}, Path: {}, Method: {}, Duration: {}ms, Error: {}", 
                    requestId, requestURI, method, duration, e.getMessage(), e);

            throw e;
        }
    }

    private boolean isExcluded(String requestURI) {
        return requestURI.startsWith("/swagger") ||
               requestURI.startsWith("/v3/api-docs") ||
               requestURI.startsWith("/actuator") ||
               requestURI.equals("/");
    }

    private String generateRequestId() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    private String extractAccessKey(HttpServletRequest request) {
        String accessKey = request.getHeader("X-API-Key");
        if (accessKey == null || accessKey.isEmpty()) {
            accessKey = request.getParameter("access_key");
        }
        return accessKey != null ? accessKey : "anonymous";
    }

    private String getClientIp(HttpServletRequest request) {
        String clientIp = request.getHeader("X-Forwarded-For");
        if (clientIp == null || clientIp.isEmpty() || "unknown".equalsIgnoreCase(clientIp)) {
            clientIp = request.getHeader("X-Real-IP");
        }
        if (clientIp == null || clientIp.isEmpty() || "unknown".equalsIgnoreCase(clientIp)) {
            clientIp = request.getRemoteAddr();
        }
        return clientIp;
    }

    private String extractRequestBody(Object[] args) {
        if (args == null || args.length == 0) {
            return null;
        }

        for (Object arg : args) {
            if (arg != null && !isPrimitiveType(arg.getClass())) {
                try {
                    return objectMapper.writeValueAsString(arg);
                } catch (Exception e) {
                    log.warn("序列化请求体失败", e);
                }
            }
        }
        return null;
    }

    private boolean isPrimitiveType(Class<?> clazz) {
        return clazz.isPrimitive() || 
               clazz == String.class || 
               clazz == Integer.class || 
               clazz == Long.class || 
               clazz == Double.class || 
               clazz == Float.class || 
               clazz == Boolean.class;
    }

    private void saveLog(ApiCallLog apiCallLog) {
        try {
            apiCallLogService.save(apiCallLog);
        } catch (Exception e) {
            log.error("保存 API 日志失败", e);
        }
    }
}
