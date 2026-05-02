package com.petshop.service.audit;

public interface ApiAuditService {
    
    void logApiAccess(String accessKey, String apiPath, String method, 
                      Integer statusCode, Long responseTime, String ipAddress);
}
