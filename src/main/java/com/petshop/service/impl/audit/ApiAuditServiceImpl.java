package com.petshop.service.impl.audit;

import org.springframework.stereotype.Service;

@Service
public class ApiAuditServiceImpl implements ApiAuditService {

    @Override
    public void logApiAccess(String accessKey, String apiPath, String method, 
                      Integer statusCode, Long responseTime, String ipAddress) {
        // TODO: implement
    }
}
