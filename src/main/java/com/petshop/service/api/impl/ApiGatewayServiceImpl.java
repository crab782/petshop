package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.api.ApiCallLog;
import com.petshop.entity.api.ApiKey;
import com.petshop.entity.api.ApiPermission;
import com.petshop.mapper.api.ApiCallLogMapper;
import com.petshop.mapper.api.ApiKeyMapper;
import com.petshop.mapper.api.ApiPermissionMapper;
import com.petshop.service.api.ApiGatewayService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ApiGatewayServiceImpl extends ServiceImpl<ApiKeyMapper, ApiKey> implements ApiGatewayService {

    @Autowired
    private ApiPermissionMapper apiPermissionMapper;

    @Autowired
    private ApiCallLogMapper apiCallLogMapper;

    @Override
    public ApiKey validateApiKey(String accessKey, String secretKey) {
        ApiKey key = getByAccessKey(accessKey);
        if (key == null || !"active".equals(key.getStatus()) || !secretKey.equals(key.getSecretKey())) {
            return null;
        }
        if (key.getExpiresAt() != null && key.getExpiresAt().isBefore(LocalDateTime.now())) {
            return null;
        }
        return key;
    }

    @Override
    public boolean validatePermission(Integer appId, String apiPath, String method) {
        LambdaQueryWrapper<ApiPermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiPermission::getAppId, appId)
                .eq(ApiPermission::getApiPath, apiPath)
                .eq(ApiPermission::getEnabled, true);
        return apiPermissionMapper.selectCount(wrapper) > 0;
    }

    @Override
    public boolean checkRateLimit(String accessKey, String apiPath) {
        ApiKey key = getByAccessKey(accessKey);
        if (key == null || key.getRateLimit() == null || key.getRateLimit() <= 0) {
            return true;
        }
        LambdaQueryWrapper<ApiCallLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiCallLog::getAccessKey, accessKey)
                .ge(ApiCallLog::getCreatedAt, LocalDateTime.now().minusMinutes(1));
        long count = apiCallLogMapper.selectCount(wrapper);
        return count < key.getRateLimit();
    }

    @Override
    public void logApiAccess(String accessKey, String apiPath, String method,
                             Integer statusCode, Long responseTime, String ipAddress) {
        ApiCallLog log = new ApiCallLog();
        log.setAccessKey(accessKey);
        log.setRequestPath(apiPath);
        log.setRequestMethod(method);
        log.setResponseCode(statusCode);
        log.setResponseTime(responseTime);
        log.setDuration(responseTime);
        log.setClientIp(ipAddress);
        log.setCreatedAt(LocalDateTime.now());
        apiCallLogMapper.insert(log);
    }

    @Override
    public List<ApiKey> getApiKeysByAppId(Integer appId) {
        LambdaQueryWrapper<ApiKey> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiKey::getAppId, appId).orderByDesc(ApiKey::getCreatedAt);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public ApiKey createApiKey(Integer appId, String keyName) {
        ApiKey key = new ApiKey();
        key.setAppId(appId);
        key.setKeyName(keyName != null && !keyName.isBlank() ? keyName : "默认密钥");
        key.setAccessKey("ak_" + UUID.randomUUID().toString().replace("-", ""));
        key.setSecretKey("sk_" + UUID.randomUUID().toString().replace("-", ""));
        key.setStatus("active");
        key.setCreatedAt(LocalDateTime.now());
        key.setUpdatedAt(LocalDateTime.now());
        baseMapper.insert(key);
        return key;
    }

    @Override
    public boolean disableApiKey(Integer keyId) {
        return updateStatus(keyId, "inactive");
    }

    @Override
    public boolean enableApiKey(Integer keyId) {
        return updateStatus(keyId, "active");
    }

    @Override
    public boolean deleteApiKey(Integer keyId) {
        return baseMapper.deleteById(keyId) > 0;
    }

    @Override
    public List<ApiPermission> getPermissionsByAppId(Integer appId) {
        LambdaQueryWrapper<ApiPermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiPermission::getAppId, appId);
        return apiPermissionMapper.selectList(wrapper);
    }

    @Override
    public ApiPermission grantPermission(Integer appId, String apiPath, String apiName, String permissionType) {
        ApiPermission permission = new ApiPermission();
        permission.setAppId(appId);
        permission.setApiPath(apiPath);
        permission.setApiName(apiName);
        permission.setPermissionType(permissionType != null ? permissionType : "read");
        permission.setEnabled(true);
        permission.setCreatedAt(LocalDateTime.now());
        permission.setUpdatedAt(LocalDateTime.now());
        apiPermissionMapper.insert(permission);
        return permission;
    }

    @Override
    public boolean revokePermission(Integer permissionId) {
        return apiPermissionMapper.deleteById(permissionId) > 0;
    }

    @Override
    public void updateLastUsedTime(String accessKey) {
        ApiKey key = getByAccessKey(accessKey);
        if (key == null) {
            return;
        }
        LambdaUpdateWrapper<ApiKey> wrapper = new LambdaUpdateWrapper<>();
        wrapper.eq(ApiKey::getId, key.getId()).set(ApiKey::getLastUsedAt, LocalDateTime.now());
        baseMapper.update(null, wrapper);
    }

    @Override
    public boolean isApiKeyExpired(String accessKey) {
        ApiKey key = getByAccessKey(accessKey);
        if (key == null) {
            return true;
        }
        if (key.getExpiresAt() == null) {
            return false;
        }
        return key.getExpiresAt().isBefore(LocalDateTime.now());
    }

    @Override
    public Object getApiAccessStats(Integer appId, String startTime, String endTime) {
        List<ApiKey> keys = getApiKeysByAppId(appId);
        List<String> accessKeys = new ArrayList<>();
        for (ApiKey key : keys) {
            if (key.getAccessKey() != null) {
                accessKeys.add(key.getAccessKey());
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        if (accessKeys.isEmpty()) {
            result.put("totalRequests", 0L);
            result.put("successRequests", 0L);
            result.put("failedRequests", 0L);
            result.put("avgResponseTime", 0L);
            result.put("callTrend", new ArrayList<>());
            return result;
        }

        LambdaQueryWrapper<ApiCallLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(ApiCallLog::getAccessKey, accessKeys);
        LocalDateTime start = parseTime(startTime, true);
        LocalDateTime end = parseTime(endTime, false);
        if (start != null) {
            wrapper.ge(ApiCallLog::getCreatedAt, start);
        }
        if (end != null) {
            wrapper.le(ApiCallLog::getCreatedAt, end);
        }
        List<ApiCallLog> logs = apiCallLogMapper.selectList(wrapper);

        long total = logs.size();
        long success = logs.stream()
                .filter(log -> log.getResponseCode() != null && log.getResponseCode() < 400)
                .count();
        long failed = total - success;
        long avg = 0L;
        List<Long> durations = new ArrayList<>();
        for (ApiCallLog log : logs) {
            Long duration = log.getResponseTime() != null ? log.getResponseTime() : log.getDuration();
            if (duration != null) {
                durations.add(duration);
            }
        }
        if (!durations.isEmpty()) {
            long sum = durations.stream().mapToLong(Long::longValue).sum();
            avg = sum / durations.size();
        }

        Map<LocalDate, List<ApiCallLog>> byDay = new LinkedHashMap<>();
        logs.stream()
                .filter(log -> log.getCreatedAt() != null)
                .sorted(Comparator.comparing(ApiCallLog::getCreatedAt))
                .forEach(log -> byDay.computeIfAbsent(log.getCreatedAt().toLocalDate(), k -> new ArrayList<>()).add(log));

        List<Map<String, Object>> trend = new ArrayList<>();
        for (Map.Entry<LocalDate, List<ApiCallLog>> entry : byDay.entrySet()) {
            List<ApiCallLog> dayLogs = entry.getValue();
            long daySuccess = dayLogs.stream()
                    .filter(log -> log.getResponseCode() != null && log.getResponseCode() < 400)
                    .count();
            long dayAvg = 0L;
            List<Long> dayDurations = new ArrayList<>();
            for (ApiCallLog log : dayLogs) {
                Long duration = log.getResponseTime() != null ? log.getResponseTime() : log.getDuration();
                if (duration != null) {
                    dayDurations.add(duration);
                }
            }
            if (!dayDurations.isEmpty()) {
                dayAvg = dayDurations.stream().mapToLong(Long::longValue).sum() / dayDurations.size();
            }
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("date", entry.getKey().toString());
            item.put("calls", dayLogs.size());
            item.put("successRate", dayLogs.isEmpty() ? 0.0 : (double) daySuccess / dayLogs.size() * 100.0);
            item.put("avgResponseTime", dayAvg);
            trend.add(item);
        }

        result.put("totalRequests", total);
        result.put("successRequests", success);
        result.put("failedRequests", failed);
        result.put("avgResponseTime", avg);
        result.put("callTrend", trend);
        return result;
    }

    private ApiKey getByAccessKey(String accessKey) {
        if (accessKey == null || accessKey.isBlank()) {
            return null;
        }
        LambdaQueryWrapper<ApiKey> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiKey::getAccessKey, accessKey).last("LIMIT 1");
        return baseMapper.selectOne(wrapper);
    }

    private boolean updateStatus(Integer keyId, String status) {
        ApiKey key = baseMapper.selectById(keyId);
        if (key == null) {
            return false;
        }
        key.setStatus(status);
        key.setUpdatedAt(LocalDateTime.now());
        return baseMapper.updateById(key) > 0;
    }

    private LocalDateTime parseTime(String value, boolean startOfDay) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String text = value.trim();
        try {
            if (text.length() == 10) {
                LocalDate date = LocalDate.parse(text);
                return startOfDay ? date.atStartOfDay() : date.atTime(23, 59, 59);
            }
            if (text.contains("T")) {
                return LocalDateTime.parse(text.substring(0, Math.min(text.length(), 19)));
            }
            return LocalDateTime.parse(text, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        } catch (Exception e) {
            return null;
        }
    }
}
