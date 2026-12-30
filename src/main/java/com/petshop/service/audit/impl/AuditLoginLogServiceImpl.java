package com.petshop.service.audit.impl;

import com.petshop.service.audit.AuditLoginLogService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditLoginLog;
import com.petshop.mapper.AuditLoginLogMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service("auditLoginLogServiceImpl")
public class AuditLoginLogServiceImpl extends ServiceImpl<AuditLoginLogMapper, AuditLoginLog> implements AuditLoginLogService {

    @Override
    public List<AuditLoginLogDTO> pageQuery(AuditLoginLogQuery query) {
        // For simplicity, return empty list - needs implementation
        return List.of();
    }

    @Override
    public Long countQuery(AuditLoginLogQuery query) {
        return 0L;
    }

    @Override
    public AuditLoginStatsDTO getStats(AuditLoginLogQuery query) {
        return new AuditLoginStatsDTO();
    }

    @Override
    public List<AuditLoginLogDTO> exportList(AuditLoginLogQuery query) {
        return List.of();
    }

    @Override
    public void logLogin(AuditLoginLog log) {
        log.setLoginTime(LocalDateTime.now());
        baseMapper.insert(log);
    }

    @Override
    public boolean detectAbnormalLocation(Integer userId, String currentIp) {
        // TODO: Implement abnormal location detection logic
        return false;
    }
}