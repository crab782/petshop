package com.petshop.service.audit.impl;

import com.petshop.service.audit.AuditLoginLogService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditLoginLog;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service("auditLoginLogServiceImpl_com_petshop_service_audit_impl")
public class AuditLoginLogServiceImpl extends ServiceImpl<BaseMapper<AuditLoginLog>, AuditLoginLog> implements AuditLoginLogService {

    public AuditLoginLogServiceImpl() { super(); }

    @Override
    public List<AuditLoginLogDTO> pageQuery(AuditLoginLogQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditLoginLogQuery query) {
        return 0L;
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
        // TODO
    }

    @Override
    public boolean detectAbnormalLocation(Integer userId, String currentIp) {
        return false;
    }

}