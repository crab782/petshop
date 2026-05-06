package com.petshop.service.impl.audit;

import com.petshop.dto.audit.AuditOperationLogQuery;
import com.petshop.entity.audit.AuditOperationLog;
import com.petshop.service.impl.AuditOperationLogServiceImpl;


import com.petshop.dto.audit.AuditOperationLogDTO;
import com.petshop.dto.audit.AuditOperationLogStatsDTO;
import com.petshop.service.audit.AuditOperationLogService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuditOperationLogServiceImpl implements AuditOperationLogService {

    @Override
    public List<AuditOperationLogDTO> pageQuery(AuditOperationLogQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditOperationLogQuery query) {
        return 0;
    }

    @Override
    public AuditOperationLogStatsDTO getStats(AuditOperationLogQuery query) {
        return null;
    }

    @Override
    public List<AuditOperationLogDTO> exportList(AuditOperationLogQuery query) {
        return List.of();
    }

    @Override
    public void logOperation(AuditOperationLog log) {
        // TODO: implement
    }
}
