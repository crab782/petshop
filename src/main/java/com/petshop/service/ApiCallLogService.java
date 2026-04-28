package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.api.ApiCallLog;

import java.time.LocalDateTime;
import java.util.List;

public interface ApiCallLogService extends IService<ApiCallLog> {

    void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode);

    void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode,
                    String requestId, String clientIp, String userAgent);

    void logApiCall(String accessKey, String apiPath, String method, Long duration, Integer statusCode,
                    String requestId, String clientIp, String userAgent,
                    String requestParams, String requestBody, String responseBody, String errorMessage);

    List<ApiCallLog> getApiCallLogs(String accessKey, LocalDateTime startTime, LocalDateTime endTime);

    List<ApiCallLog> getApiCallLogs(String accessKey, LocalDateTime startTime, LocalDateTime endTime, Integer limit);

    Long getCallCountByAccessKey(String accessKey, LocalDateTime startTime, LocalDateTime endTime);

    Double getAverageDuration(String accessKey, LocalDateTime startTime, LocalDateTime endTime);
}
