package com.petshop.interceptor;

import com.petshop.entity.audit.AuditLoginLog;
import com.petshop.service.audit.AbnormalLoginDetectionService;
import com.petshop.service.audit.AuditLoginLogService;
import com.petshop.service.audit.IpLocationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.time.LocalDateTime;

/**
 * 登录审计拦截器
 */
@Component
public class LoginAuditInterceptor implements HandlerInterceptor {

    private static final Logger logger = LoggerFactory.getLogger(LoginAuditInterceptor.class);

    @Autowired
    private AuditLoginLogService auditLoginLogService;

    @Autowired
    private IpLocationService ipLocationService;

    @Autowired
    private AbnormalLoginDetectionService abnormalLoginDetectionService;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 检测是否为登录请求
        String uri = request.getRequestURI();
        if (uri.contains("/auth/login") || uri.contains("/admin/login")) {
            // 在登录成功后的拦截器中记录日志
            request.setAttribute("isLoginRequest", true);
        }
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                                Object handler, Exception ex) throws Exception {
        Boolean isLoginRequest = (Boolean) request.getAttribute("isLoginRequest");
        if (Boolean.TRUE.equals(isLoginRequest)) {
            recordLoginLog(request, response, ex);
        }
    }

    /**
     * 记录登录日志
     */
    private void recordLoginLog(HttpServletRequest request, HttpServletResponse response, Exception ex) {
        try {
            AuditLoginLog loginLog = new AuditLoginLog();

            String clientIp = getClientIp(request);
            String location = ipLocationService.parseIpLocation(clientIp);

            loginLog.setLoginIp(clientIp);
            loginLog.setLoginLocation(location);
            loginLog.setLoginTime(LocalDateTime.now());
            loginLog.setDeviceType(getDeviceType(request));
            loginLog.setBrowserInfo(getBrowserInfo(request));
            loginLog.setOsInfo(getOsInfo(request));

            if (ex != null) {
                loginLog.setLoginResult("failure");
                loginLog.setFailureReason(ex.getMessage());
            } else if (response.getStatus() >= 200 && response.getStatus() < 300) {
                loginLog.setLoginResult("success");

                // 检测异地登录
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                if (authentication != null && authentication.getPrincipal() != null) {
                    // TODO: 提取用户 ID
                    Integer userId = 1;
                    boolean isAbnormal = abnormalLoginDetectionService.isAbnormalLogin(userId, clientIp);
                    loginLog.setIsAbnormal(isAbnormal);
                    if (isAbnormal) {
                        loginLog.setAbnormalType("ABNORMAL_LOCATION");
                    }

                    // 记录登录地点
                    abnormalLoginDetectionService.recordLoginLocation(userId, clientIp, location);
                }
            } else {
                loginLog.setLoginResult("failure");
                loginLog.setFailureReason("登录失败");
            }

            auditLoginLogService.logLogin(loginLog);
        } catch (Exception e) {
            logger.error("记录登录日志失败：{}", e.getMessage(), e);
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

    private String getDeviceType(HttpServletRequest request) {
        String userAgent = request.getHeader("User-Agent");
        if (userAgent == null) {
            return "Unknown";
        }
        if (userAgent.contains("Mobile") || userAgent.contains("Android") || userAgent.contains("iPhone")) {
            return "Mobile";
        }
        return "PC";
    }

    private String getBrowserInfo(HttpServletRequest request) {
        String userAgent = request.getHeader("User-Agent");
        return userAgent != null ? userAgent : "Unknown";
    }

    private String getOsInfo(HttpServletRequest request) {
        String userAgent = request.getHeader("User-Agent");
        if (userAgent == null) {
            return "Unknown";
        }
        if (userAgent.contains("Windows")) {
            return "Windows";
        } else if (userAgent.contains("Mac")) {
            return "MacOS";
        } else if (userAgent.contains("Linux")) {
            return "Linux";
        }
        return "Unknown";
    }
}
