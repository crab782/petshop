package com.petshop.service.impl;

import com.petshop.service.ApiCallLogService;
import com.petshop.entity.api.ApiCallLog;
import com.petshop.mapper.ApiCallLogMapper;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;

import java.time.LocalDateTime;
import java.util.List;

@Service("apiCallLogServiceImplCore2")
public class ApiCallLogServiceImpl extends ServiceImpl<ApiCallLogMapper, ApiCallLog> implements ApiCallLogService {

    @Override
    public void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode) { }

    @Override
    public void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode, String requestId, String clientIp, String userAgent) { }

    @Override
    public void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode, String requestId, String clientIp, String userAgent, String requestParams, String requestBody, String responseBody, String errorMessage) { }

    @Override
    public List<ApiCallLog> getApiCallLogs(String accessKey, LocalDateTime startTime, LocalDateTime endTime) { return List.of(); }

    @Override
    public List<ApiCallLog> getApiCallLogs(String accessKey, LocalDateTime startTime, LocalDateTime endTime, Integer limit) { return List.of(); }

    @Override
    public Long getCallCountByAccessKey(String accessKey, LocalDateTime startTime, LocalDateTime endTime) { return 0L; }

    @Override
    public Double getAverageDuration(String accessKey, LocalDateTime startTime, LocalDateTime endTime) { return 0.0; }
}
