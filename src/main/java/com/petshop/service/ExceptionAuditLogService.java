package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.exception.ExceptionAuditLog;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 异常审计日志服务接口
 */
public interface ExceptionAuditLogService extends IService<ExceptionAuditLog> {
    
    /**
     * 记录审计日志
     */
    ExceptionAuditLog recordLog(ExceptionAuditLog log);
    
    /**
     * 查询审计日志
     */
    List<ExceptionAuditLog> getAuditLogs(Long exceptionId);
    
    /**
     * 查询敏感操作日志
     */
    List<ExceptionAuditLog> getSensitiveLogs(LocalDateTime startTime, LocalDateTime endTime);
    
    /**
     * 查询高风险操作日志
     */
    List<ExceptionAuditLog> getHighRiskLogs(LocalDateTime startTime, LocalDateTime endTime);
    
    /**
     * 统计操作数据
     */
    Map<String, Object> getOperationStatistics(String operation,
                                                LocalDateTime startTime,
                                                LocalDateTime endTime);
    
    /**
     * 导出审计日志
     */
    byte[] exportAuditLogs(List<Long> logIds, String format);
}
