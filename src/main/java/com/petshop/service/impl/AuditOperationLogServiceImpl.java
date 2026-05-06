package com.petshop.service.impl;

import com.petshop.service.impl.AuditOperationLogServiceImpl;


import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.audit.AuditOperationLogDTO;
import com.petshop.dto.audit.AuditOperationLogQuery;
import com.petshop.dto.audit.AuditOperationLogStatsDTO;
import com.petshop.entity.audit.AuditOperationLog;
import com.petshop.mapper.AuditOperationLogMapper;
import com.petshop.service.audit.AuditOperationLogService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 操作日志服务实现
 */
@Service
public class AuditOperationLogServiceImpl extends ServiceImpl<AuditOperationLogMapper, AuditOperationLog> 
        implements AuditOperationLogService {

    @Override
    public List<AuditOperationLogDTO> pageQuery(AuditOperationLogQuery query) {
        LambdaQueryWrapper<AuditOperationLog> wrapper = buildQueryWrapper(query);
        wrapper.orderByDesc(AuditOperationLog::getCreatedAt);
        
        Page<AuditOperationLog> page = new Page<>(query.getPageNum(), query.getPageSize());
        Page<AuditOperationLog> resultPage = page(page, wrapper);
        
        return resultPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Long countQuery(AuditOperationLogQuery query) {
        LambdaQueryWrapper<AuditOperationLog> wrapper = buildQueryWrapper(query);
        return count(wrapper);
    }

    @Override
    public AuditOperationLogStatsDTO getStats(AuditOperationLogQuery query) {
        AuditOperationLogStatsDTO stats = new AuditOperationLogStatsDTO();
        
        LambdaQueryWrapper<AuditOperationLog> wrapper = new LambdaQueryWrapper<>();
        if (query.getStartTime() != null) {
            wrapper.ge(AuditOperationLog::getCreatedAt, query.getStartTime());
        }
        if (query.getEndTime() != null) {
            wrapper.le(AuditOperationLog::getCreatedAt, query.getEndTime());
        }
        
        Long totalCount = count(wrapper);
        stats.setTotalCount(totalCount);
        
        LambdaQueryWrapper<AuditOperationLog> successWrapper = wrapper.clone();
        successWrapper.eq(AuditOperationLog::getStatus, "success");
        Long successCount = count(successWrapper);
        stats.setSuccessCount(successCount);
        
        stats.setFailureCount(totalCount - successCount);
        
        if (totalCount > 0) {
            stats.setSuccessRate((double) successCount / totalCount * 100);
        } else {
            stats.setSuccessRate(0.0);
        }
        
        List<Map<String, Object>> moduleStats = baseMapper.selectModuleStats(
                query.getStartTime(), query.getEndTime());
        stats.setModuleStats(moduleStats.stream()
                .collect(Collectors.toMap(
                        m -> String.valueOf(m.get("module")),
                        m -> Long.valueOf(String.valueOf(m.get("count")))
                )));
        
        List<Map<String, Object>> typeStats = baseMapper.selectTypeStats(
                query.getStartTime(), query.getEndTime());
        stats.setTypeStats(typeStats.stream()
                .collect(Collectors.toMap(
                        m -> String.valueOf(m.get("type")),
                        m -> Long.valueOf(String.valueOf(m.get("count")))
                )));
        
        return stats;
    }

    @Override
    public List<AuditOperationLogDTO> exportList(AuditOperationLogQuery query) {
        LambdaQueryWrapper<AuditOperationLog> wrapper = buildQueryWrapper(query);
        wrapper.orderByDesc(AuditOperationLog::getCreatedAt);
        
        List<AuditOperationLog> logs = list(wrapper);
        return logs.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void logOperation(AuditOperationLog log) {
        save(log);
    }

    private LambdaQueryWrapper<AuditOperationLog> buildQueryWrapper(AuditOperationLogQuery query) {
        LambdaQueryWrapper<AuditOperationLog> wrapper = new LambdaQueryWrapper<>();
        
        if (query.getOperatorId() != null) {
            wrapper.eq(AuditOperationLog::getOperatorId, query.getOperatorId());
        }
        if (query.getOperatorName() != null && !query.getOperatorName().isEmpty()) {
            wrapper.like(AuditOperationLog::getOperatorName, query.getOperatorName());
        }
        if (query.getOperationType() != null && !query.getOperationType().isEmpty()) {
            wrapper.eq(AuditOperationLog::getOperationType, query.getOperationType());
        }
        if (query.getOperationModule() != null && !query.getOperationModule().isEmpty()) {
            wrapper.eq(AuditOperationLog::getOperationModule, query.getOperationModule());
        }
        if (query.getRequestUrl() != null && !query.getRequestUrl().isEmpty()) {
            wrapper.like(AuditOperationLog::getRequestUrl, query.getRequestUrl());
        }
        if (query.getIpAddress() != null && !query.getIpAddress().isEmpty()) {
            wrapper.eq(AuditOperationLog::getIpAddress, query.getIpAddress());
        }
        if (query.getStatus() != null && !query.getStatus().isEmpty()) {
            wrapper.eq(AuditOperationLog::getStatus, query.getStatus());
        }
        if (query.getStartTime() != null) {
            wrapper.ge(AuditOperationLog::getCreatedAt, query.getStartTime());
        }
        if (query.getEndTime() != null) {
            wrapper.le(AuditOperationLog::getCreatedAt, query.getEndTime());
        }
        
        return wrapper;
    }

    private AuditOperationLogDTO convertToDTO(AuditOperationLog log) {
        AuditOperationLogDTO dto = new AuditOperationLogDTO();
        BeanUtils.copyProperties(log, dto);
        return dto;
    }
}
