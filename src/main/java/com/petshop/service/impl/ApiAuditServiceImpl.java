package com.petshop.service.impl;

import com.petshop.service.impl.ApiAuditServiceImpl;


import com.petshop.service.audit.ApiAuditService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class ApiAuditServiceImpl implements ApiAuditService {
    
    @Override
    public void logApiAccess(String accessKey, String apiPath, String method, 
                             Integer statusCode, Long responseTime, String ipAddress) {
        log.debug("API审计日志: accessKey={}, apiPath={}, method={}, statusCode={}, responseTime={}ms, ipAddress={}",
                accessKey, apiPath, method, statusCode, responseTime, ipAddress);
    }
}
