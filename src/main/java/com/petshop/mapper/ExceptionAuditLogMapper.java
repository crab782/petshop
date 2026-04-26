package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.exception.ExceptionAuditLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 异常审计日志 Mapper 接口
 */
@Mapper
public interface ExceptionAuditLogMapper extends BaseMapper<ExceptionAuditLog> {
    
    /**
     * 查询异常记录的审计日志
     */
    List<ExceptionAuditLog> selectByExceptionId(@Param("exceptionId") Long exceptionId);
    
    /**
     * 查询操作人的审计日志
     */
    List<ExceptionAuditLog> selectByOperatorId(@Param("operatorId") Long operatorId,
                                                 @Param("limit") Integer limit);
    
    /**
     * 查询敏感操作日志
     */
    List<ExceptionAuditLog> selectSensitiveLogs(@Param("startTime") LocalDateTime startTime,
                                                  @Param("endTime") LocalDateTime endTime);
    
    /**
     * 查询高风险操作日志
     */
    List<ExceptionAuditLog> selectHighRiskLogs(@Param("startTime") LocalDateTime startTime,
                                                 @Param("endTime") LocalDateTime endTime);
    
    /**
     * 统计操作次数
     */
    Integer countOperations(@Param("operation") String operation,
                            @Param("startTime") LocalDateTime startTime,
                            @Param("endTime") LocalDateTime endTime);
    
    /**
     * 按操作类型统计数量
     */
    List<java.util.Map<String, Object>> countByOperationType(@Param("startTime") LocalDateTime startTime,
                                                              @Param("endTime") LocalDateTime endTime);
    
    /**
     * 按模块统计数量
     */
    List<java.util.Map<String, Object>> countByModule(@Param("startTime") LocalDateTime startTime,
                                                       @Param("endTime") LocalDateTime endTime);
    
    /**
     * 查询审批待处理的日志
     */
    List<ExceptionAuditLog> selectPendingApprovals();
    
    /**
     * 删除过期的审计日志
     */
    Integer deleteExpiredLogs(@Param("days") Integer days);
}
