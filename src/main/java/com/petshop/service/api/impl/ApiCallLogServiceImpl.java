package com.petshop.service.api.impl;

import com.petshop.service.api.ApiCallLogService;
import com.petshop.entity.api.ApiCallLog;
import java.util.List;
import org.springframework.stereotype.Service;

@Service("apiCallLogServiceApi")
public class ApiCallLogServiceImpl implements ApiCallLogService {

    @Override
    public ApiCallLog save(ApiCallLog apiCallLog) {
        return null;
    }

    @Override
    public ApiCallLog getById(Long id) {
        return null;
    }

    @Override
    public List<ApiCallLog> getByApiKeyId(Long apiKeyId) {
        return List.of();
    }

    @Override
    public List<ApiCallLog> getByAccessKey(String accessKey) {
        return List.of();
    }

    @Override
    public List<ApiCallLog> getRecentLogs(int limit) {
        return List.of();
    }

    @Override
    public void deleteOldLogs(int daysToKeep) {
        // TODO
    }

}