package com.petshop.service.impl.audit;

import com.petshop.dto.audit.AuditApiLogQuery;
import com.petshop.entity.audit.AuditApiLog;
import com.petshop.service.impl.audit.AuditApiLogServiceImpl;


import com.petshop.dto.audit.AuditApiLogDTO;
import com.petshop.dto.audit.AuditApiStatsDTO;
import com.petshop.service.audit.AuditApiLogService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuditApiLogServiceImpl implements AuditApiLogService {

    @Override
    public List<AuditApiLogDTO> pageQuery(AuditApiLogQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditApiLogQuery query) {
        return 0;
    }

    @Override
    public AuditApiStatsDTO getStats(AuditApiLogQuery query) {
        return null;
    }

    @Override
    public List<AuditApiLogDTO> exportList(AuditApiLogQuery query) {
        return List.of();
    }

    @Override
    public void logApi(AuditApiLog log) {
        // TODO: implement
    }

    @Override
    public boolean checkRateLimit(String key, int limit, int window) {
        return false;
    }
}
