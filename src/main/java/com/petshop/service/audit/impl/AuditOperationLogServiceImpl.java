package com.petshop.service.audit.impl;

import com.petshop.service.audit.AuditOperationLogService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditOperationLog;
import com.petshop.mapper.AuditOperationLogMapper;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service("auditOperationLogServiceImpl")
public class AuditOperationLogServiceImpl extends ServiceImpl<AuditOperationLogMapper, AuditOperationLog> implements AuditOperationLogService {

    @Autowired
    private AuditOperationLogMapper auditOperationLogMapper;

    @Override
    public List<AuditOperationLogDTO> pageQuery(AuditOperationLogQuery query) {
        // Build dynamic query with mybatis-plus wrapper
        // For simplicity, using mapper method
        return auditOperationLogMapper.selectPageList(query);
    }

    @Override
    public Long countQuery(AuditOperationLogQuery query) {
        return auditOperationLogMapper.selectPageCount(query);
    }

    @Override
    public AuditOperationLogStatsDTO getStats(AuditOperationLogQuery query) {
        AuditOperationLogStatsDTO stats = new AuditOperationLogStatsDTO();
        
        // Total count
        stats.setTotalCount(auditOperationLogMapper.selectCount(null));
        
        // Success/Failure counts
        stats.setSuccessCount(auditOperationLogMapper.selectCount(
            com.baomidou.mybatisplus.core.toolkit.StringUtils.equalsTo("status", "success")
        ));
        stats.setFailureCount(auditOperationLogMapper.selectCount(
            com.baomidou.mybatisplus.core.toolkit.StringUtils.equalsTo("status", "failure")
        ));
        
        // Success rate
        if (stats.getTotalCount() > 0) {
            stats.setSuccessRate((double) stats.getSuccessCount() / stats.getTotalCount() * 100);
        }
        
        // Module stats
        stats.setModuleStats(auditOperationLogMapper.selectModuleStats(query.getStartTime(), query.getEndTime())
            .stream()
            .collect(Collectors.toMap(m -> (String) m.get("module"), m -> ((Number) m.get("count")).longValue())));
        
        // Type stats
        stats.setTypeStats(auditOperationLogMapper.selectTypeStats(query.getStartTime(), query.getEndTime())
            .stream()
            .collect(Collectors.toMap(m -> (String) m.get("type"), m -> ((Number) m.get("count")).longValue())));
        
        return stats;
    }

    @Override
    public List<AuditOperationLogDTO> exportList(AuditOperationLogQuery query) {
        return auditOperationLogMapper.selectPageList(query);
    }

    @Override
    public void logOperation(AuditOperationLog log) {
        log.setCreatedAt(LocalDateTime.now());
        auditOperationLogMapper.insert(log);
    }
}