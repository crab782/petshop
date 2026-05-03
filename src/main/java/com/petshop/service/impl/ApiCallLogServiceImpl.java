package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.api.ApiCallLog;
import com.petshop.mapper.ApiCallLogMapper;
import com.petshop.service.ApiCallLogService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ApiCallLogServiceImpl extends ServiceImpl<ApiCallLogMapper, ApiCallLog> implements ApiCallLogService {

    private static final Logger logger = LoggerFactory.getLogger(ApiCallLogServiceImpl.class);

    @Override
    @Async
    public void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode) {
        logApiCall(accessKey, apiPath, method, duration, statusCode, null, null, null);
    }

    @Override
    @Async
    public void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode,
                           String requestId, String clientIp, String userAgent) {
        logApiCall(accessKey, apiPath, method, duration, statusCode, requestId, clientIp, userAgent, null, null, null, null);
    }

    @Override
    @Async
    public void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode,
                           String requestId, String clientIp, String userAgent,
                           String requestParams, String requestBody, String responseBody, String errorMessage) {
        try {
            ApiCallLog log = new ApiCallLog();
            log.setAccessKey(accessKey);
            log.setRequestPath(apiPath);
            log.setRequestMethod(method);
            log.setResponseTime(duration);
            log.setResponseCode(statusCode);
            log.setRequestId(requestId);
            log.setClientIp(clientIp);
            log.setUserAgent(userAgent);
            log.setRequestParams(requestParams);
            log.setRequestBody(requestBody);
            log.setResponseBody(responseBody);
            log.setErrorMessage(errorMessage);
            log.setCreatedAt(LocalDateTime.now());

            save(log);
        } catch (Exception e) {
            logger.error("记录API调用日志失败: accessKey={}, apiPath={}, error={}", accessKey, apiPath, e.getMessage(), e);
        }
    }

    @Override
    public List<ApiCallLog> getApiCallLogs(String accessKey, LocalDateTime startTime, LocalDateTime endTime) {
        return getApiCallLogs(accessKey, startTime, endTime, 100);
    }

    @Override
    public List<ApiCallLog> getApiCallLogs(String accessKey, LocalDateTime startTime, LocalDateTime endTime, Integer limit) {
        return lambdaQuery()
                .eq(ApiCallLog::getAccessKey, accessKey)
                .ge(startTime != null, ApiCallLog::getCreatedAt, startTime)
                .le(endTime != null, ApiCallLog::getCreatedAt, endTime)
                .orderByDesc(ApiCallLog::getCreatedAt)
                .last("LIMIT " + limit)
                .list();
    }

    @Override
    public Long getCallCountByAccessKey(String accessKey, LocalDateTime startTime, LocalDateTime endTime) {
        return lambdaQuery()
                .eq(ApiCallLog::getAccessKey, accessKey)
                .ge(startTime != null, ApiCallLog::getCreatedAt, startTime)
                .le(endTime != null, ApiCallLog::getCreatedAt, endTime)
                .count();
    }

    @Override
    public Double getAverageDuration(String accessKey, LocalDateTime startTime, LocalDateTime endTime) {
        List<ApiCallLog> logs = lambdaQuery()
                .eq(ApiCallLog::getAccessKey, accessKey)
                .ge(startTime != null, ApiCallLog::getCreatedAt, startTime)
                .le(endTime != null, ApiCallLog::getCreatedAt, endTime)
                .list();

        if (logs.isEmpty()) {
            return 0.0;
        }

        return logs.stream()
                .mapToLong(ApiCallLog::getDuration)
                .average()
                .orElse(0.0);
    }
}
