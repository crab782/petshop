package com.petshop.interceptor;

import com.petshop.component.ApiRateLimiter;
import com.petshop.entity.api.ApiKey;
import com.petshop.security.ApiSignatureValidator;
import com.petshop.service.ApiCallLogService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.BufferedReader;
import java.util.UUID;

@Component
public class ApiGatewayInterceptor implements HandlerInterceptor {

    private static final Logger logger = LoggerFactory.getLogger(ApiGatewayInterceptor.class);

    private static final String HEADER_ACCESS_KEY = "X-Access-Key";
    private static final String HEADER_TIMESTAMP = "X-Timestamp";
    private static final String HEADER_NONCE = "X-Nonce";
    private static final String HEADER_SIGNATURE = "X-Signature";

    @Value("${api.gateway.rate-limit.default:100}")
    private int defaultRateLimit;

    @Value("${api.gateway.enabled:true}")
    private boolean gatewayEnabled;

    @Autowired
    private ApiSignatureValidator signatureValidator;

    @Autowired
    private ApiRateLimiter rateLimiter;

    @Autowired
    private ApiCallLogService apiCallLogService;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if (!gatewayEnabled) {
            return true;
        }

        long startTime = System.currentTimeMillis();
        String requestId = UUID.randomUUID().toString();
        request.setAttribute("startTime", startTime);
        request.setAttribute("requestId", requestId);

        String accessKey = request.getHeader(HEADER_ACCESS_KEY);
        String timestamp = request.getHeader(HEADER_TIMESTAMP);
        String nonce = request.getHeader(HEADER_NONCE);
        String signature = request.getHeader(HEADER_SIGNATURE);

        if (accessKey == null || timestamp == null || nonce == null || signature == null) {
            logger.warn("API网关验证失败: 缺少必要的认证头信息, requestId={}", requestId);
            sendErrorResponse(response, 401, "缺少必要的认证头信息");
            return false;
        }

        String requestBody = getRequestBody(request);

        ApiKey apiKey = signatureValidator.validateAndGetApiKey(accessKey, timestamp, nonce, requestBody, signature);
        if (apiKey == null) {
            logger.warn("API网关验证失败: 签名验证失败, accessKey={}, requestId={}", accessKey, requestId);
            sendErrorResponse(response, 401, "签名验证失败");
            return false;
        }

        int rateLimit = apiKey.getRateLimit() != null ? apiKey.getRateLimit() : defaultRateLimit;
        if (!rateLimiter.isAllowed(accessKey, rateLimit)) {
            logger.warn("API网关限流: accessKey={}, rateLimit={}, requestId={}", accessKey, rateLimit, requestId);
            sendErrorResponse(response, 429, "请求过于频繁，请稍后再试");
            return false;
        }

        if (apiKey.getIpWhitelist() != null && !apiKey.getIpWhitelist().isEmpty()) {
            String clientIp = getClientIp(request);
            if (!isIpAllowed(clientIp, apiKey.getIpWhitelist())) {
                logger.warn("API网关验证失败: IP不在白名单中, accessKey={}, clientIp={}, requestId={}", accessKey, clientIp, requestId);
                sendErrorResponse(response, 403, "IP不在白名单中");
                return false;
            }
        }

        request.setAttribute("apiKey", apiKey);
        request.setAttribute("accessKey", accessKey);

        rateLimiter.recordCall(accessKey);

        logger.info("API网关验证通过: accessKey={}, apiPath={}, requestId={}", accessKey, request.getRequestURI(), requestId);

        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        Long startTime = (Long) request.getAttribute("startTime");
        String requestId = (String) request.getAttribute("requestId");
        String accessKey = (String) request.getAttribute("accessKey");

        if (startTime != null && accessKey != null) {
            long duration = System.currentTimeMillis() - startTime;

            apiCallLogService.logApiCall(
                    accessKey,
                    request.getRequestURI(),
                    request.getMethod(),
                    duration,
                    response.getStatus(),
                    requestId,
                    getClientIp(request),
                    request.getHeader("User-Agent")
            );
        }
    }

    private String getRequestBody(HttpServletRequest request) {
        try {
            StringBuilder sb = new StringBuilder();
            BufferedReader reader = request.getReader();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            return sb.toString();
        } catch (Exception e) {
            logger.warn("读取请求体失败: {}", e.getMessage());
            return "";
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }

    private boolean isIpAllowed(String clientIp, String ipWhitelist) {
        if (ipWhitelist == null || ipWhitelist.isEmpty()) {
            return true;
        }

        String[] allowedIps = ipWhitelist.split(",");
        for (String allowedIp : allowedIps) {
            allowedIp = allowedIp.trim();
            if (allowedIp.equals(clientIp)) {
                return true;
            }
            if (allowedIp.endsWith("*") && clientIp.startsWith(allowedIp.substring(0, allowedIp.length() - 1))) {
                return true;
            }
        }
        return false;
    }

    private void sendErrorResponse(HttpServletResponse response, int status, String message) throws Exception {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(String.format("{\"code\":%d,\"message\":\"%s\"}", status, message));
    }
}
