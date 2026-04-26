package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskContentAudit;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 内容审核 Mapper 接口
 * 用于平台内容审核和风险控制
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "内容审核 Mapper", description = "用于平台内容审核和风险控制")
public interface RiskContentAuditMapper extends BaseMapper<RiskContentAudit> {

    /**
     * 按审核状态统计内容审核记录
     * 
     * @param auditStatus 审核状态
     * @return 审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_content_audit WHERE audit_status = #{auditStatus}")
    Long countByAuditStatus(@Param("auditStatus") String auditStatus);

    /**
     * 按内容类型统计审核记录
     * 
     * @param contentType 内容类型
     * @return 审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_content_audit WHERE content_type = #{contentType}")
    Long countByContentType(@Param("contentType") String contentType);

    /**
     * 按风险等级统计审核记录
     * 
     * @param riskLevel 风险等级
     * @return 审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_content_audit WHERE risk_level = #{riskLevel}")
    Long countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 按时间范围统计审核记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_content_audit WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待审核的内容记录
     * 
     * @return 待审核的内容记录列表
     */
    @Select("SELECT * FROM risk_content_audit WHERE audit_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskContentAudit> selectPendingRecords();

    /**
     * 查询审核未通过的内容记录
     * 
     * @return 审核未通过的内容记录列表
     */
    @Select("SELECT * FROM risk_content_audit WHERE audit_status = 'REJECTED' ORDER BY created_at DESC")
    List<RiskContentAudit> selectRejectedRecords();

    /**
     * 查询高风险内容记录
     * 
     * @return 高风险内容记录列表
     */
    @Select("SELECT * FROM risk_content_audit WHERE risk_level IN ('HIGH', 'CRITICAL') " +
            "ORDER BY created_at DESC")
    List<RiskContentAudit> selectHighRiskRecords();

    /**
     * 按用户 ID 查询内容审核记录
     * 
     * @param userId 用户 ID
     * @return 内容审核记录列表
     */
    @Select("SELECT * FROM risk_content_audit WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<RiskContentAudit> selectByUserId(@Param("userId") Long userId);

    /**
     * 按时间范围和审核状态查询审核记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param auditStatus 审核状态
     * @return 审核记录列表
     */
    @Select("SELECT * FROM risk_content_audit WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND audit_status = #{auditStatus} ORDER BY created_at DESC")
    List<RiskContentAudit> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("auditStatus") String auditStatus);

    /**
     * 统计各审核状态的内容数量
     * 
     * @return 审核状态和数量映射
     */
    @Select("SELECT audit_status, COUNT(*) as count FROM risk_content_audit " +
            "GROUP BY audit_status")
    List<Map<String, Object>> groupByAuditStatus();

    /**
     * 统计各内容类型的审核数量
     * 
     * @return 内容类型和数量映射
     */
    @Select("SELECT content_type, COUNT(*) as count FROM risk_content_audit " +
            "GROUP BY content_type")
    List<Map<String, Object>> groupByContentType();

    /**
     * 统计各风险等级的审核数量
     * 
     * @return 风险等级和数量映射
     */
    @Select("SELECT risk_level, COUNT(*) as count FROM risk_content_audit " +
            "GROUP BY risk_level")
    List<Map<String, Object>> groupByRiskLevel();

    /**
     * 查询用户的内容审核记录
     * 
     * @param userId 用户 ID
     * @param auditStatus 审核状态
     * @return 内容审核记录列表
     */
    @Select("SELECT * FROM risk_content_audit WHERE user_id = #{userId} " +
            "AND audit_status = #{auditStatus} ORDER BY created_at DESC")
    List<RiskContentAudit> selectByUserIdAndStatus(
            @Param("userId") Long userId,
            @Param("auditStatus") String auditStatus);

    /**
     * 查询包含敏感词的内容记录
     * 
     * @param sensitiveWord 敏感词
     * @return 内容审核记录列表
     */
    @Select("SELECT * FROM risk_content_audit WHERE content_text LIKE CONCAT('%', #{sensitiveWord}, '%') " +
            "ORDER BY created_at DESC")
    List<RiskContentAudit> selectBySensitiveWord(@Param("sensitiveWord") String sensitiveWord);
}
