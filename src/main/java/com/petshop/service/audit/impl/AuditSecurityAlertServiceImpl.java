package com.petshop.service.audit.impl;

import com.petshop.service.audit.AuditSecurityAlertService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditSecurityAlert;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class AuditSecurityAlertServiceImpl extends ServiceImpl<BaseMapper<AuditSecurityAlert>, AuditSecurityAlert> implements AuditSecurityAlertService {

    public AuditSecurityAlertServiceImpl() { super(); }

    @Override
    public List<AuditSecurityAlertDTO> pageQuery(AuditAlertQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditAlertQuery query) {
        return 0L;
    }

    @Override
    public AuditAlertStatsDTO getStats(AuditAlertQuery query) {
        return null;
    }

    @Override
    public void createAlert(AuditSecurityAlert alert) {
        // TODO
    }

    @Override
    public void handleAlert(Long id, Integer handlerId, String handlerName, String handleResult) {
        // TODO
    }

    @Override
    public void ignoreAlert(Long id) {
        // TODO
    }

    @Override
    public void sendNotification(AuditSecurityAlert alert) {
        // TODO
    }

}