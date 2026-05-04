package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskAuditLog;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 审核日志 Mapper 接口
 * 用于记录和管理内容审核的操作日志
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Tag(name = "审核日志 Mapper", description = "用于记录和管理内容审核的操作日志")
@Mapper
@Component("riskAuditLogMapper")
public interface RiskAuditLogMapper extends BaseMapper<RiskAuditLog> {

    /**
     * 按操作类型统计审核日志
     * 
     * @param operationType 操作类型
     * @return 审核日志数量
     */
    @Select("SELECT COUNT(*) FROM risk_audit_log WHERE operation_type = #{operationType}")
    Long countByOperationType(@Param("operationType") String operationType);

    /**
     * 按审核结果统计审核日志
     * 
     * @param auditResult 审核结果
     * @return 审核日志数量
     */
    @Select("SELECT COUNT(*) FROM risk_audit_log WHERE audit_result = #{auditResult}")
    Long countByAuditResult(@Param("auditResult") String auditResult);

    /**
     * 按内容类型统计审核日志
     * 
     * @param contentType 内容类型
     * @return 审核日志数量
     */
    @Select("SELECT COUNT(*) FROM risk_audit_log WHERE content_type = #{contentType}")
    Long countByContentType(@Param("contentType") String contentType);

    /**
     * 按时间范围统计审核日志
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 审核日志数量
     */
    @Select("SELECT COUNT(*) FROM risk_audit_log WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 按审核员 ID 统计审核日志
     * 
     * @param auditorId 审核员 ID
     * @return 审核日志数量
     */
    @Select("SELECT COUNT(*) FROM risk_audit_log WHERE auditor_id = #{auditorId}")
    Long countByAuditorId(@Param("auditorId") Long auditorId);

    /**
     * 查询最近的审核日志
     * 
     * @param limit 限制数量
     * @return 审核日志列表
     */
    @Select("SELECT * FROM risk_audit_log ORDER BY created_at DESC LIMIT #{limit}")
    List<RiskAuditLog> selectRecentLogs(@Param("limit") Integer limit);

    /**
     * 按内容 ID 查询审核日志
     * 
     * @param contentId 内容 ID
     * @return 审核日志列表
     */
    @Select("SELECT * FROM risk_audit_log WHERE content_id = #{contentId} " +
            "ORDER BY created_at DESC")
    List<RiskAuditLog> selectByContentId(@Param("contentId") Long contentId);

    /**
     * 按审核员 ID 查询审核日志
     * 
     * @param auditorId 审核员 ID
     * @return 审核日志列表
     */
    @Select("SELECT * FROM risk_audit_log WHERE auditor_id = #{auditorId} " +
            "ORDER BY created_at DESC")
    List<RiskAuditLog> selectByAuditorId(@Param("auditorId") Long auditorId);

    /**
     * 按时间范围和操作类型查询审核日志
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param operationType 操作类型
     * @return 审核日志列表
     */
    @Select("SELECT * FROM risk_audit_log WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND operation_type = #{operationType} ORDER BY created_at DESC")
    List<RiskAuditLog> selectByTimeRangeAndOperation(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("operationType") String operationType);

    /**
     * 统计各操作类型的审核日志数量
     * 
     * @return 操作类型和数量映射
     */
    @Select("SELECT operation_type, COUNT(*) as count FROM risk_audit_log " +
            "GROUP BY operation_type")
    List<Map<String, Object>> groupByOperationType();

    /**
     * 统计各审核结果的审核日志数量
     * 
     * @return 审核结果和数量映射
     */
    @Select("SELECT audit_result, COUNT(*) as count FROM risk_audit_log " +
            "GROUP BY audit_result")
    List<Map<String, Object>> groupByAuditResult();

    /**
     * 统计各内容类型的审核日志数量
     * 
     * @return 内容类型和数量映射
     */
    @Select("SELECT content_type, COUNT(*) as count FROM risk_audit_log " +
            "GROUP BY content_type")
    List<Map<String, Object>> groupByContentType();

    /**
     * 统计各审核员的审核日志数量
     * 
     * @return 审核员 ID 和数量映射
     */
    @Select("SELECT auditor_id, COUNT(*) as count FROM risk_audit_log " +
            "GROUP BY auditor_id ORDER BY count DESC")
    List<Map<String, Object>> groupByAuditorId();

    /**
     * 查询审核通过的日志
     * 
     * @return 审核通过的日志列表
     */
    @Select("SELECT * FROM risk_audit_log WHERE audit_result = 'APPROVED' " +
            "ORDER BY created_at DESC")
    List<RiskAuditLog> selectApprovedLogs();

    /**
     * 查询审核拒绝的日志
     * 
     * @return 审核拒绝的日志列表
     */
    @Select("SELECT * FROM risk_audit_log WHERE audit_result = 'REJECTED' " +
            "ORDER BY created_at DESC")
    List<RiskAuditLog> selectRejectedLogs();

    /**
     * 查询特定审核员的审核统计
     * 
     * @param auditorId 审核员 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 审核统计信息
     */
    @Select("SELECT auditor_id, COUNT(*) as total_count, " +
            "SUM(CASE WHEN audit_result = 'APPROVED' THEN 1 ELSE 0 END) as approved_count, " +
            "SUM(CASE WHEN audit_result = 'REJECTED' THEN 1 ELSE 0 END) as rejected_count " +
            "FROM risk_audit_log WHERE auditor_id = #{auditorId} " +
            "AND created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY auditor_id")
    List<Map<String, Object>> countAuditorStats(
            @Param("auditorId") Long auditorId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
