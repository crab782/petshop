package com.petshop.service.audit.impl;

import com.petshop.service.audit.AuditOperationLogService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditOperationLog;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service("auditOperationLogServiceImpl_com_petshop_service_audit_impl")
public class AuditOperationLogServiceImpl extends ServiceImpl<BaseMapper<AuditOperationLog>, AuditOperationLog> implements AuditOperationLogService {

    public AuditOperationLogServiceImpl() { super(); }

    @Override
    public List<AuditOperationLogDTO> pageQuery(AuditOperationLogQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditOperationLogQuery query) {
        return 0L;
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
        // TODO
    }

}