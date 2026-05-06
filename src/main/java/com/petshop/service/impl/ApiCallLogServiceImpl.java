package com.petshop.service.impl;

import com.petshop.entity.api.ApiCallLog;
import com.petshop.service.impl.ApiCallLogServiceImpl;


import com.petshop.service.ApiCallLogService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ApiCallLogServiceImpl implements ApiCallLogService {

    @Override
    public void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode) {
        // TODO: implement
    }

    @Override
    public void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode, String requestId, String clientIp, String userAgent) {
        // TODO: implement
    }

    @Override
    public void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode, String requestId, String clientIp, String userAgent, String requestParams, String requestBody, String responseBody, String errorMessage) {
        // TODO: implement
    }

    @Override
    public List<ApiCallLog> getApiCallLogs(String accessKey, LocalDateTime startTime, LocalDateTime endTime) {
        return List.of();
    }

    @Override
    public List<ApiCallLog> getApiCallLogs(String accessKey, LocalDateTime startTime, LocalDateTime endTime, Integer limit) {
        return List.of();
    }

    @Override
    public Long getCallCountByAccessKey(String accessKey, LocalDateTime startTime, LocalDateTime endTime) {
        return 0;
    }

    @Override
    public Double getAverageDuration(String accessKey, LocalDateTime startTime, LocalDateTime endTime) {
        return 0.0;
    }
}
