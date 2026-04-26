package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.exception.ExceptionAuditLog;
import com.petshop.mapper.ExceptionAuditLogMapper;
import com.petshop.service.ExceptionAuditLogService;
import com.petshop.utils.ExceptionUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 异常审计日志服务实现类
 */
@Slf4j
@Service
public class ExceptionAuditLogServiceImpl extends ServiceImpl<ExceptionAuditLogMapper, ExceptionAuditLog>
        implements ExceptionAuditLogService {
    
    @Autowired
    private ExceptionAuditLogMapper auditLogMapper;
    
    @Override
    public ExceptionAuditLog recordLog(ExceptionAuditLog auditLog) {
        log.info("记录审计日志：{}", auditLog.getAuditOperation());
        
        auditLog.setLogNo(ExceptionUtils.generateAuditLogNo());
        auditLog.setOperationTime(LocalDateTime.now());
        auditLog.setDeleted(0);
        
        save(auditLog);
        return auditLog;
    }
    
    @Override
    public List<ExceptionAuditLog> getAuditLogs(Long exceptionId) {
        return auditLogMapper.selectByExceptionId(exceptionId);
    }
    
    @Override
    public List<ExceptionAuditLog> getSensitiveLogs(LocalDateTime startTime, LocalDateTime endTime) {
        return auditLogMapper.selectSensitiveLogs(startTime, endTime);
    }
    
    @Override
    public List<ExceptionAuditLog> getHighRiskLogs(LocalDateTime startTime, LocalDateTime endTime) {
        return auditLogMapper.selectHighRiskLogs(startTime, endTime);
    }
    
    @Override
    public Map<String, Object> getOperationStatistics(String operation,
                                                       LocalDateTime startTime,
                                                       LocalDateTime endTime) {
        Map<String, Object> stats = new HashMap<>();
        
        Integer count = auditLogMapper.countOperations(operation, startTime, endTime);
        stats.put("count", count);
        
        return stats;
    }
    
    @Override
    public byte[] exportAuditLogs(List<Long> logIds, String format) {
        // TODO: 实现导出逻辑
        log.info("导出审计日志：{}, 格式：{}", logIds, format);
        return new byte[0];
    }
}
