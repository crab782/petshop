package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskQualificationAudit;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 资质审核 Mapper 接口
 * 用于资质审核流程的管理和记录
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "资质审核 Mapper", description = "用于资质审核流程的管理和记录")
public interface RiskQualificationAuditMapper extends BaseMapper<RiskQualificationAudit> {

    /**
     * 按审核状态统计审核记录
     * 
     * @param auditStatus 审核状态
     * @return 审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_audit WHERE audit_status = #{auditStatus}")
    Long countByAuditStatus(@Param("auditStatus") String auditStatus);

    /**
     * 按资质类型统计审核记录
     * 
     * @param qualificationType 资质类型
     * @return 审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_audit WHERE qualification_type = #{qualificationType}")
    Long countByQualificationType(@Param("qualificationType") String qualificationType);

    /**
     * 按审核员 ID 统计审核记录
     * 
     * @param auditorId 审核员 ID
     * @return 审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_audit WHERE auditor_id = #{auditorId}")
    Long countByAuditorId(@Param("auditorId") Long auditorId);

    /**
     * 按时间范围统计审核记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_audit WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待审核的资质记录
     * 
     * @return 待审核的资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_audit WHERE audit_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskQualificationAudit> selectPendingRecords();

    /**
     * 查询审核通过的资质记录
     * 
     * @return 审核通过的资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_audit WHERE audit_status = 'APPROVED' ORDER BY created_at DESC")
    List<RiskQualificationAudit> selectApprovedRecords();

    /**
     * 查询审核拒绝的资质记录
     * 
     * @return 审核拒绝的资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_audit WHERE audit_status = 'REJECTED' ORDER BY created_at DESC")
    List<RiskQualificationAudit> selectRejectedRecords();

    /**
     * 按资质 ID 查询审核记录
     * 
     * @param qualificationId 资质 ID
     * @return 审核记录列表
     */
    @Select("SELECT * FROM risk_qualification_audit WHERE qualification_id = #{qualificationId} " +
            "ORDER BY created_at DESC")
    List<RiskQualificationAudit> selectByQualificationId(@Param("qualificationId") Long qualificationId);

    /**
     * 按审核员 ID 查询审核记录
     * 
     * @param auditorId 审核员 ID
     * @return 审核记录列表
     */
    @Select("SELECT * FROM risk_qualification_audit WHERE auditor_id = #{auditorId} " +
            "ORDER BY created_at DESC")
    List<RiskQualificationAudit> selectByAuditorId(@Param("auditorId") Long auditorId);

    /**
     * 按时间范围和审核状态查询审核记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param auditStatus 审核状态
     * @return 审核记录列表
     */
    @Select("SELECT * FROM risk_qualification_audit WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND audit_status = #{auditStatus} ORDER BY created_at DESC")
    List<RiskQualificationAudit> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("auditStatus") String auditStatus);

    /**
     * 统计各审核状态的审核数量
     * 
     * @return 审核状态和数量映射
     */
    @Select("SELECT audit_status, COUNT(*) as count FROM risk_qualification_audit " +
            "GROUP BY audit_status")
    List<Map<String, Object>> groupByAuditStatus();

    /**
     * 统计各资质类型的审核数量
     * 
     * @return 资质类型和数量映射
     */
    @Select("SELECT qualification_type, COUNT(*) as count FROM risk_qualification_audit " +
            "GROUP BY qualification_type")
    List<Map<String, Object>> groupByQualificationType();

    /**
     * 统计各审核员的审核数量
     * 
     * @return 审核员 ID 和数量映射
     */
    @Select("SELECT auditor_id, COUNT(*) as count FROM risk_qualification_audit " +
            "GROUP BY auditor_id ORDER BY count DESC")
    List<Map<String, Object>> groupByAuditorId();

    /**
     * 查询最新的审核记录
     * 
     * @param limit 限制数量
     * @return 审核记录列表
     */
    @Select("SELECT * FROM risk_qualification_audit ORDER BY created_at DESC LIMIT #{limit}")
    List<RiskQualificationAudit> selectRecentRecords(@Param("limit") Integer limit);

    /**
     * 查询特定审核员的审核统计
     * 
     * @param auditorId 审核员 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 审核统计信息
     */
    @Select("SELECT auditor_id, COUNT(*) as total_count, " +
            "SUM(CASE WHEN audit_status = 'APPROVED' THEN 1 ELSE 0 END) as approved_count, " +
            "SUM(CASE WHEN audit_status = 'REJECTED' THEN 1 ELSE 0 END) as rejected_count " +
            "FROM risk_qualification_audit WHERE auditor_id = #{auditorId} " +
            "AND created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY auditor_id")
    List<Map<String, Object>> countAuditorStats(
            @Param("auditorId") Long auditorId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询需要复审的资质记录
     * 
     * @return 需要复审的资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_audit WHERE need_reaudit = 1 " +
            "AND audit_status != 'PENDING' ORDER BY created_at DESC")
    List<RiskQualificationAudit> selectNeedReauditRecords();
}
