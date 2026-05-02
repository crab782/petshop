package com.petshop.security.api;

import com.petshop.component.ApiRateLimiter;
import com.petshop.entity.api.ApiKey;
import com.petshop.service.api.ApiGatewayService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Slf4j
@Component
@RequiredArgsConstructor
public class ApiRateLimitInterceptor implements HandlerInterceptor {

    private final ApiRateLimiter apiRateLimiter;
    private final ApiGatewayService apiGatewayService;

    private static final int DEFAULT_RATE_LIMIT = 100;
    private static final int DEFAULT_RATE_LIMIT_WINDOW = 60;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String accessKey = request.getHeader("X-Access-Key");
        String apiPath = request.getRequestURI();

        if (accessKey == null || accessKey.isEmpty()) {
            return true;
        }

        String rateLimitKey = buildRateLimitKey(accessKey, apiPath);

        int rateLimit = getRateLimitForAccessKey(accessKey);

        if (!apiRateLimiter.allowRequest(rateLimitKey, rateLimit)) {
            log.warn("API rate limit exceeded for accessKey: {}, path: {}", accessKey, apiPath);

            response.setStatus(429);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":429,\"message\":\"请求频率超限，请稍后重试\"}");
            return false;
        }

        return true;
    }

    private String buildRateLimitKey(String accessKey, String apiPath) {
        return "rate_limit:" + accessKey + ":" + apiPath;
    }

    private int getRateLimitForAccessKey(String accessKey) {
        return DEFAULT_RATE_LIMIT;
    }
}
