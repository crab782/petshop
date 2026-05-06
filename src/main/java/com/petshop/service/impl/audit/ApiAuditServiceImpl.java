package com.petshop.service.impl.audit;

import com.petshop.service.impl.ApiAuditServiceImpl;


import com.petshop.service.audit.ApiAuditService;


import org.springframework.stereotype.Service;

@Service
public class ApiAuditServiceImpl implements ApiAuditService {

    @Override
    public void logApiAccess(String accessKey, String apiPath, String method, Integer statusCode, Long responseTime, String ipAddress) {
        // TODO: implement
    }
}
