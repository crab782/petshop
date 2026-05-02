package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.api.ApiKey;
import com.petshop.entity.api.ApiPermission;
import com.petshop.entity.ApiRateLimit;
import com.petshop.entity.ApiAccessLog;
import com.petshop.mapper.api.ApiKeyMapper;
import com.petshop.mapper.api.ApiPermissionMapper;
import com.petshop.mapper.ApiRateLimitMapper;
import com.petshop.mapper.ApiAccessLogMapper;
import com.petshop.service.api.ApiGatewayService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@Transactional(rollbackFor = Exception.class)
public class ApiGatewayServiceImpl extends ServiceImpl<ApiKeyMapper, ApiKey> implements ApiGatewayService {

    private final ApiKeyMapper apiKeyMapper;
    private final ApiPermissionMapper apiPermissionMapper;
    private final ApiRateLimitMapper apiRateLimitMapper;
    private final ApiAccessLogMapper apiAccessLogMapper;

    private static final int DEFAULT_RATE_LIMIT = 100;
    private static final int RATE_LIMIT_WINDOW_SECONDS = 60;

    public ApiGatewayServiceImpl(ApiKeyMapper apiKeyMapper,
                                   ApiPermissionMapper apiPermissionMapper,
                                   ApiRateLimitMapper apiRateLimitMapper,
                                   ApiAccessLogMapper apiAccessLogMapper) {
        this.apiKeyMapper = apiKeyMapper;
        this.apiPermissionMapper = apiPermissionMapper;
        this.apiRateLimitMapper = apiRateLimitMapper;
        this.apiAccessLogMapper = apiAccessLogMapper;
    }

    @Override
    public ApiKey validateApiKey(String accessKey, String secretKey) {
        log.info("验证API密钥: accessKey={}", accessKey);
        
        ApiKey apiKey = apiKeyMapper.selectOne(new LambdaQueryWrapper<ApiKey>()
                .eq(ApiKey::getAccessKey, accessKey)
                .eq(ApiKey::getSecretKey, secretKey)
                .eq(ApiKey::getStatus, "active"));
        
        if (apiKey != null) {
            if (apiKey.getExpiresAt() != null && apiKey.getExpiresAt().isBefore(LocalDateTime.now())) {
                log.warn("API密钥已过期: accessKey={}", accessKey);
                return null;
            }
            updateLastUsedTime(accessKey);
        }
        
        return apiKey;
    }

    @Override
    public boolean validatePermission(Integer appId, String apiPath, String method) {
        log.info("验证API权限: appId={}, apiPath={}, method={}", appId, apiPath, method);
        
        long count = apiPermissionMapper.selectCount(new LambdaQueryWrapper<ApiPermission>()
                .eq(ApiPermission::getAppId, appId)
                .eq(ApiPermission::getApiPath, apiPath)
                .eq(ApiPermission::getEnabled, true));
        
        return count > 0;
    }

    @Override
    public boolean checkRateLimit(String accessKey, String apiPath) {
        log.debug("检查API限流: accessKey={}, apiPath={}", accessKey, apiPath);
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime windowStart = now.minusSeconds(RATE_LIMIT_WINDOW_SECONDS);
        
        cleanExpiredRateLimits(accessKey, apiPath, now);
        
        LambdaQueryWrapper<ApiRateLimit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiRateLimit::getAccessKey, accessKey)
                .eq(ApiRateLimit::getApiPath, apiPath)
                .ge(ApiRateLimit::getWindowEnd, now)
                .orderByDesc(ApiRateLimit::getWindowStart)
                .last("LIMIT 1");
        
        ApiRateLimit rateLimit = apiRateLimitMapper.selectOne(wrapper);
        
        if (rateLimit == null) {
            rateLimit = new ApiRateLimit();
            rateLimit.setAccessKey(accessKey);
            rateLimit.setApiPath(apiPath);
            rateLimit.setRequestCount(1);
            rateLimit.setWindowStart(now);
            rateLimit.setWindowEnd(now.plusSeconds(RATE_LIMIT_WINDOW_SECONDS));
            rateLimit.setCreatedAt(now);
            rateLimit.setUpdatedAt(now);
            apiRateLimitMapper.insert(rateLimit);
            return true;
        }
        
        if (rateLimit.getRequestCount() >= DEFAULT_RATE_LIMIT) {
            log.warn("API限流触发: accessKey={}, apiPath={}, count={}", accessKey, apiPath, rateLimit.getRequestCount());
            return false;
        }
        
        rateLimit.setRequestCount(rateLimit.getRequestCount() + 1);
        rateLimit.setUpdatedAt(now);
        apiRateLimitMapper.updateById(rateLimit);
        
        return true;
    }

    private void cleanExpiredRateLimits(String accessKey, String apiPath, LocalDateTime now) {
        LambdaQueryWrapper<ApiRateLimit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiRateLimit::getAccessKey, accessKey)
                .eq(ApiRateLimit::getApiPath, apiPath)
                .lt(ApiRateLimit::getWindowEnd, now);
        apiRateLimitMapper.delete(wrapper);
    }

    @Override
    public void logApiAccess(String accessKey, String apiPath, String method,
                             Integer statusCode, Long responseTime, String ipAddress) {
        log.info("记录API访问日志: accessKey={}, apiPath={}, method={}, statusCode={}, responseTime={}ms, ip={}",
                accessKey, apiPath, method, statusCode, responseTime, ipAddress);
        
        ApiAccessLog accessLog = new ApiAccessLog();
        accessLog.setAccessKey(accessKey);
        accessLog.setApiPath(apiPath);
        accessLog.setMethod(method);
        accessLog.setStatusCode(statusCode);
        accessLog.setResponseTime(responseTime);
        accessLog.setIpAddress(ipAddress);
        accessLog.setRequestTime(LocalDateTime.now());
        accessLog.setCreatedAt(LocalDateTime.now());
        
        apiAccessLogMapper.insert(accessLog);
    }

    @Override
    public List<ApiKey> getApiKeysByAppId(Integer appId) {
        log.info("获取应用的API密钥列表: appId={}", appId);
        return apiKeyMapper.selectList(new LambdaQueryWrapper<ApiKey>()
                .eq(ApiKey::getAppId, appId)
                .orderByDesc(ApiKey::getCreatedAt));
    }

    @Override
    public ApiKey createApiKey(Integer appId, String keyName) {
        log.info("创建API密钥: appId={}, keyName={}", appId, keyName);
        
        ApiKey apiKey = new ApiKey();
        apiKey.setAppId(appId);
        apiKey.setKeyName(keyName);
        apiKey.setAccessKey(generateAccessKey());
        apiKey.setSecretKey(generateSecretKey());
        apiKey.setStatus("active");
        apiKey.setCreatedAt(LocalDateTime.now());
        apiKey.setUpdatedAt(LocalDateTime.now());
        
        apiKeyMapper.insert(apiKey);
        return apiKey;
    }

    @Override
    public boolean disableApiKey(Integer keyId) {
        log.info("禁用API密钥: keyId={}", keyId);
        return updateApiKeyStatus(keyId, "inactive");
    }

    @Override
    public boolean enableApiKey(Integer keyId) {
        log.info("启用API密钥: keyId={}", keyId);
        return updateApiKeyStatus(keyId, "active");
    }

    @Override
    public boolean deleteApiKey(Integer keyId) {
        log.info("删除API密钥: keyId={}", keyId);
        return apiKeyMapper.deleteById(keyId) > 0;
    }

    @Override
    public List<ApiPermission> getPermissionsByAppId(Integer appId) {
        log.info("获取应用的API权限列表: appId={}", appId);
        return apiPermissionMapper.selectList(new LambdaQueryWrapper<ApiPermission>()
                .eq(ApiPermission::getAppId, appId)
                .orderByAsc(ApiPermission::getApiPath));
    }

    @Override
    public ApiPermission grantPermission(Integer appId, String apiPath, String apiName, String permissionType) {
        log.info("授予API权限: appId={}, apiPath={}, permissionType={}", appId, apiPath, permissionType);
        
        ApiPermission permission = new ApiPermission();
        permission.setAppId(appId);
        permission.setApiPath(apiPath);
        permission.setApiName(apiName);
        permission.setPermissionType(permissionType);
        permission.setEnabled(true);
        permission.setCreatedAt(LocalDateTime.now());
        permission.setUpdatedAt(LocalDateTime.now());
        
        apiPermissionMapper.insert(permission);
        return permission;
    }

    @Override
    public boolean revokePermission(Integer permissionId) {
        log.info("撤销API权限: permissionId={}", permissionId);
        return apiPermissionMapper.deleteById(permissionId) > 0;
    }

    @Override
    public void updateLastUsedTime(String accessKey) {
        log.debug("更新API密钥最后使用时间: accessKey={}", accessKey);
        
        ApiKey apiKey = apiKeyMapper.selectOne(new LambdaQueryWrapper<ApiKey>()
                .eq(ApiKey::getAccessKey, accessKey));
        
        if (apiKey != null) {
            apiKey.setLastUsedAt(LocalDateTime.now());
            apiKeyMapper.updateById(apiKey);
        }
    }

    @Override
    public boolean isApiKeyExpired(String accessKey) {
        ApiKey apiKey = apiKeyMapper.selectOne(new LambdaQueryWrapper<ApiKey>()
                .eq(ApiKey::getAccessKey, accessKey));
        
        if (apiKey == null || apiKey.getExpiresAt() == null) {
            return false;
        }
        
        return apiKey.getExpiresAt().isBefore(LocalDateTime.now());
    }

    @Override
    public Object getApiAccessStats(Integer appId, String startTime, String endTime) {
        log.info("获取API访问统计: appId={}, startTime={}, endTime={}", appId, startTime, endTime);
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("appId", appId);
        stats.put("startTime", startTime);
        stats.put("endTime", endTime);
        stats.put("totalRequests", 0);
        stats.put("successRequests", 0);
        stats.put("failedRequests", 0);
        stats.put("avgResponseTime", 0L);
        
        return stats;
    }

    private boolean updateApiKeyStatus(Integer keyId, String status) {
        ApiKey apiKey = apiKeyMapper.selectById(keyId);
        if (apiKey != null) {
            apiKey.setStatus(status);
            apiKey.setUpdatedAt(LocalDateTime.now());
            return apiKeyMapper.updateById(apiKey) > 0;
        }
        return false;
    }

    private String generateAccessKey() {
        return "ak_" + UUID.randomUUID().toString().replace("-", "").substring(0, 20);
    }

    private String generateSecretKey() {
        return "sk_" + UUID.randomUUID().toString().replace("-", "");
    }
}
