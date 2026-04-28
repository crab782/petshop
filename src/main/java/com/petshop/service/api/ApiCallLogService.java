package com.petshop.service.api;

import com.petshop.entity.api.ApiCallLog;

import java.util.List;

public interface ApiCallLogService {

    ApiCallLog save(ApiCallLog apiCallLog);

    ApiCallLog getById(Long id);

    List<ApiCallLog> getByApiKeyId(Long apiKeyId);

    List<ApiCallLog> getByAccessKey(String accessKey);

    List<ApiCallLog> getRecentLogs(int limit);

    void deleteOldLogs(int daysToKeep);
}
