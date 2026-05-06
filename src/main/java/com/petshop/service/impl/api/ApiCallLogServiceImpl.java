package com.petshop.service.impl.api;

import com.petshop.entity.api.ApiCallLog;
import com.petshop.service.impl.ApiCallLogServiceImpl;


import com.petshop.service.ApiCallLogService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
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
        // TODO: implement
    }
}
