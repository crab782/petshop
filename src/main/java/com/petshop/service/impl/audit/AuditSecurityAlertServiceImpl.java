package com.petshop.service.impl.audit;

import com.petshop.dto.audit.AuditAlertQuery;
import com.petshop.entity.audit.AuditSecurityAlert;
import com.petshop.service.impl.audit.AuditSecurityAlertServiceImpl;


import com.petshop.dto.audit.AuditAlertStatsDTO;
import com.petshop.dto.audit.AuditSecurityAlertDTO;
import com.petshop.service.audit.AuditSecurityAlertService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuditSecurityAlertServiceImpl implements AuditSecurityAlertService {

    @Override
    public List<AuditSecurityAlertDTO> pageQuery(AuditAlertQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditAlertQuery query) {
        return 0;
    }

    @Override
    public AuditAlertStatsDTO getStats(AuditAlertQuery query) {
        return null;
    }

    @Override
    public void createAlert(AuditSecurityAlert alert) {
        // TODO: implement
    }

    @Override
    public void handleAlert(Long id, Integer handlerId, String handlerName, String handleResult) {
        // TODO: implement
    }

    @Override
    public void ignoreAlert(Long id) {
        // TODO: implement
    }

    @Override
    public void sendNotification(AuditSecurityAlert alert) {
        // TODO: implement
    }
}
