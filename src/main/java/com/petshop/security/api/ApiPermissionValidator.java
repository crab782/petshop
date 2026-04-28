package com.petshop.security.api;

import com.petshop.entity.api.ApiKey;
import com.petshop.entity.api.ApiPermission;
import com.petshop.service.api.ApiPermissionService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * API 权限验证器
 * 验证应用是否有权限访问指定的 API 资源
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ApiPermissionValidator {

    private final ApiPermissionService apiPermissionService;

    /**
     * 验证权限
     *
     * @param request HTTP 请求
     * @param appId 应用 ID
     * @return 有权限返回 true
     */
    public boolean validate(HttpServletRequest request, Integer appId) {
        if (appId == null) {
            return false;
        }

        String requestURI = request.getRequestURI();
        String method = request.getMethod();

        if (hasPermission(appId, requestURI, method)) {
            return true;
        }

        if (hasPermission(appId, requestURI, "*")) {
            return true;
        }

        if (hasPermission(appId, "/*", method)) {
            return true;
        }

        if (hasPermission(appId, "/*", "*")) {
            return true;
        }

        log.warn("API 权限验证失败，应用 ID: {}, 请求路径：{}, 请求方法：{}", appId, requestURI, method);
        return false;
    }

    /**
     * 检查 IP 白名单
     *
     * @param apiKey API 密钥
     * @param clientIp 客户端 IP
     * @return IP 在白名单内返回 true
     */
    public boolean checkIpWhitelist(ApiKey apiKey, String clientIp) {
        if (apiKey == null || apiKey.getIpWhitelist() == null || apiKey.getIpWhitelist().isEmpty()) {
            return true;
        }

        String ipWhitelist = apiKey.getIpWhitelist();
        if (ipWhitelist.contains(clientIp)) {
            return true;
        }

        if (ipWhitelist.contains("*") || ipWhitelist.contains("0.0.0.0/0")) {
            return true;
        }

        String[] ips = ipWhitelist.split(",");
        for (String ip : ips) {
            ip = ip.trim();
            if (ip.contains("*")) {
                String prefix = ip.replace("*.*", "").replace("*", "");
                if (clientIp.startsWith(prefix)) {
                    return true;
                }
            } else if (ip.contains("/")) {
                if (isIpInCidr(clientIp, ip)) {
                    return true;
                }
            } else if (ip.equals(clientIp)) {
                return true;
            }
        }

        log.warn("IP 不在白名单内，Access Key: {}, 客户端 IP: {}", apiKey.getAccessKey(), clientIp);
        return false;
    }

    private boolean hasPermission(Integer appId, String apiPath, String method) {
        List<ApiPermission> permissions = apiPermissionService.getPermissionsByAppId(appId);
        
        for (ApiPermission permission : permissions) {
            if (matchPath(permission.getApiPath(), apiPath) && 
                matchMethod(permission.getPermissionType(), method)) {
                return true;
            }
        }
        
        return false;
    }

    private boolean matchPath(String pattern, String path) {
        if (pattern.equals(path)) {
            return true;
        }
        
        if (pattern.endsWith("/**")) {
            String prefix = pattern.substring(0, pattern.length() - 3);
            return path.startsWith(prefix);
        }
        
        if (pattern.endsWith("/*")) {
            String prefix = pattern.substring(0, pattern.length() - 2);
            return path.startsWith(prefix) && !path.substring(prefix.length()).contains("/");
        }
        
        return false;
    }

    private boolean matchMethod(String permissionType, String method) {
        if ("*".equals(permissionType)) {
            return true;
        }
        
        if ("admin".equals(permissionType)) {
            return true;
        }
        
        if ("write".equals(permissionType)) {
            return "GET".equalsIgnoreCase(method) || 
                   "POST".equalsIgnoreCase(method) || 
                   "PUT".equalsIgnoreCase(method) || 
                   "DELETE".equalsIgnoreCase(method);
        }
        
        if ("read".equals(permissionType)) {
            return "GET".equalsIgnoreCase(method);
        }
        
        return permissionType.equalsIgnoreCase(method);
    }

    private boolean isIpInCidr(String ip, String cidr) {
        try {
            String[] cidrParts = cidr.split("/");
            String cidrIp = cidrParts[0];
            int prefixLength = Integer.parseInt(cidrParts[1]);

            long cidrIpLong = ipToLong(cidrIp);
            long clientIpLong = ipToLong(ip);

            long mask = -1L << (32 - prefixLength);

            return (cidrIpLong & mask) == (clientIpLong & mask);
        } catch (Exception e) {
            log.error("CIDR 验证失败：{}", e.getMessage());
            return false;
        }
    }

    private long ipToLong(String ip) {
        String[] parts = ip.split("\\.");
        long result = 0;
        for (int i = 0; i < 4; i++) {
            result = (result << 8) + Integer.parseInt(parts[i]);
        }
        return result;
    }
}
