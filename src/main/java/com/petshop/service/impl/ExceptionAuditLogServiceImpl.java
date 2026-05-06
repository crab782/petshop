package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.exception.ExceptionAuditLog;
import com.petshop.mapper.ExceptionAuditLogMapper;
import com.petshop.service.ExceptionAuditLogService;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ExceptionAuditLogServiceImpl extends ServiceImpl<ExceptionAuditLogMapper, ExceptionAuditLog> implements ExceptionAuditLogService {

    @Override
    public ExceptionAuditLog recordLog(ExceptionAuditLog log) {
        log.setOperationTime(LocalDateTime.now());
        log.setCreateTime(LocalDateTime.now());
        save(log);
        return log;
    }

    @Override
    public List<ExceptionAuditLog> getAuditLogs(Long exceptionId) {
        return list(new LambdaQueryWrapper<ExceptionAuditLog>()
                .eq(ExceptionAuditLog::getExceptionId, exceptionId)
                .orderByDesc(ExceptionAuditLog::getOperationTime));
    }

    @Override
    public List<ExceptionAuditLog> getSensitiveLogs(LocalDateTime startTime, LocalDateTime endTime) {
        return list(new LambdaQueryWrapper<ExceptionAuditLog>()
                .eq(ExceptionAuditLog::getIsSensitive, true)
                .ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime)
                .orderByDesc(ExceptionAuditLog::getOperationTime));
    }

    @Override
    public List<ExceptionAuditLog> getHighRiskLogs(LocalDateTime startTime, LocalDateTime endTime) {
        return list(new LambdaQueryWrapper<ExceptionAuditLog>()
                .in(ExceptionAuditLog::getRiskLevel, "HIGH", "CRITICAL")
                .ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime)
                .orderByDesc(ExceptionAuditLog::getOperationTime));
    }

    @Override
    public Map<String, Object> getOperationStatistics(String operation,
                                                       LocalDateTime startTime,
                                                       LocalDateTime endTime) {
        LambdaQueryWrapper<ExceptionAuditLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime);
        
        if (operation != null) {
            wrapper.eq(ExceptionAuditLog::getAuditOperation, operation);
        }

        List<ExceptionAuditLog> logs = list(wrapper);
        
        Map<String, Long> countByResult = logs.stream()
                .collect(Collectors.groupingBy(ExceptionAuditLog::getOperationResult, Collectors.counting()));
        
        Map<String, Long> countByRole = logs.stream()
                .collect(Collectors.groupingBy(ExceptionAuditLog::getOperatorRole, Collectors.counting()));

        return Map.of(
                "totalCount", logs.size(),
                "countByResult", countByResult,
                "countByRole", countByRole,
                "avgDuration", logs.stream()
                        .filter(log -> log.getOperationDuration() != null)
                        .mapToLong(ExceptionAuditLog::getOperationDuration)
                        .average()
                        .orElse(0.0)
        );
    }

    @Override
    public byte[] exportAuditLogs(List<Long> logIds, String format) {
        List<ExceptionAuditLog> logs = listByIds(logIds);
        StringBuilder content = new StringBuilder();
        content.append("logNo,exceptionId,operation,operator,result,time\n");
        for (ExceptionAuditLog log : logs) {
            content.append(String.format("%s,%s,%s,%s,%s,%s\n",
                    log.getLogNo(),
                    log.getExceptionId(),
                    log.getAuditOperation(),
                    log.getOperatorName(),
                    log.getOperationResult(),
                    log.getOperationTime()));
        }
        return content.toString().getBytes(StandardCharsets.UTF_8);
    }
}
