package com.petshop.service.audit;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class ApiAuditServiceImpl implements ApiAuditService {

    @Override
    public void logApiAccess(String accessKey, String apiPath, String method, 
                              Integer statusCode, Long responseTime, String ipAddress) {
        log.info("API Access Log - accessKey: {}, path: {}, method: {}, status: {}, time: {}ms, ip: {}",
                accessKey, apiPath, method, statusCode, responseTime, ipAddress);
    }
}
