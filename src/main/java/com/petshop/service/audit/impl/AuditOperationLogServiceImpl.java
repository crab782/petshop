package com.petshop.service.audit.impl;

import com.petshop.service.audit.AuditOperationLogService;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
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
        long current = query != null && query.getPageNum() != null && query.getPageNum() > 0 ? query.getPageNum() : 1;
        long size = query != null && query.getPageSize() != null && query.getPageSize() > 0 ? query.getPageSize() : 10;
        IPage<AuditOperationLogDTO> page = new Page<>(current, size);
        return auditOperationLogMapper.selectPageList(page, query).getRecords();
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
            new QueryWrapper<AuditOperationLog>().eq("status", "success")
        ));
        stats.setFailureCount(auditOperationLogMapper.selectCount(
            new QueryWrapper<AuditOperationLog>().eq("status", "failure")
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
        IPage<AuditOperationLogDTO> page = new Page<>(1, 10000);
        return auditOperationLogMapper.selectPageList(page, query).getRecords();
    }

    @Override
    public void logOperation(AuditOperationLog log) {
        log.setCreatedAt(LocalDateTime.now());
        auditOperationLogMapper.insert(log);
    }
}