package com.petshop.service.audit.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditOperationLog;
import com.petshop.mapper.AuditOperationLogMapper;
import com.petshop.service.audit.AuditOperationLogService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 操作日志服务实现类
 */
@Service
public class AuditOperationLogServiceImpl extends ServiceImpl<AuditOperationLogMapper, AuditOperationLog>
        implements AuditOperationLogService {

    @Override
    public List<AuditOperationLogDTO> pageQuery(AuditOperationLogQuery query) {
        Page<AuditOperationLog> page = new Page<>(query.getPageNum(), query.getPageSize());
        LambdaQueryWrapper<AuditOperationLog> wrapper = buildQueryWrapper(query);
        Page<AuditOperationLog> resultPage = this.page(page, wrapper);

        return resultPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Long countQuery(AuditOperationLogQuery query) {
        LambdaQueryWrapper<AuditOperationLog> wrapper = buildQueryWrapper(query);
        return this.count(wrapper);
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

        Long totalCount = this.count(wrapper);
        stats.setTotalCount(totalCount);

        LambdaQueryWrapper<AuditOperationLog> successWrapper = wrapper.clone()
                .eq(AuditOperationLog::getStatus, "success");
        Long successCount = this.count(successWrapper);
        stats.setSuccessCount(successCount);

        Long failureCount = totalCount - successCount;
        stats.setFailureCount(failureCount);

        Double successRate = totalCount > 0 ? (double) successCount / totalCount * 100 : 0.0;
        stats.setSuccessRate(successRate);

        // 模块统计
        List<Map<String, Object>> moduleStats = this.getBaseMapper().selectModuleStats(
                query.getStartTime(), query.getEndTime());
        stats.setModuleStats(moduleStats.stream()
                .collect(Collectors.toMap(
                        m -> (String) m.get("module"),
                        m -> ((Number) m.get("count")).longValue())));

        // 类型统计
        List<Map<String, Object>> typeStats = this.getBaseMapper().selectTypeStats(
                query.getStartTime(), query.getEndTime());
        stats.setTypeStats(typeStats.stream()
                .collect(Collectors.toMap(
                        m -> (String) m.get("type"),
                        m -> ((Number) m.get("count")).longValue())));

        return stats;
    }

    @Override
    public List<AuditOperationLogDTO> exportList(AuditOperationLogQuery query) {
        LambdaQueryWrapper<AuditOperationLog> wrapper = buildQueryWrapper(query);
        List<AuditOperationLog> list = this.list(wrapper);
        return list.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public void logOperation(AuditOperationLog log) {
        this.save(log);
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

        wrapper.orderByDesc(AuditOperationLog::getCreatedAt);
        return wrapper;
    }

    private AuditOperationLogDTO convertToDTO(AuditOperationLog entity) {
        AuditOperationLogDTO dto = new AuditOperationLogDTO();
        BeanUtils.copyProperties(entity, dto);
        return dto;
    }
}
