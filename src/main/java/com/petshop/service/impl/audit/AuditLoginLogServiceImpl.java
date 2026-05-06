package com.petshop.service.impl.audit;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuditLoginLogServiceImpl implements AuditLoginLogService {

    @Override
    public List<AuditLoginLogDTO> pageQuery(AuditLoginLogQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditLoginLogQuery query) {
        return 0;
    }

    @Override
    public AuditLoginStatsDTO getStats(AuditLoginLogQuery query) {
        return null;
    }

    @Override
    public List<AuditLoginLogDTO> exportList(AuditLoginLogQuery query) {
        return List.of();
    }

    @Override
    public void logLogin(AuditLoginLog log) {
        // TODO: implement
    }

    @Override
    public boolean detectAbnormalLocation(Integer userId, String currentIp) {
        return false;
    }
}
