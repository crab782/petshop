package com.petshop.mapper.config;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.config.ConfigAudit;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 配置审核 Mapper 接口
 * 用于管理配置审核记录
 */
@Mapper
public interface ConfigAuditMapper extends BaseMapper<ConfigAudit> {

    /**
     * 根据配置 ID 查询审核记录
     * @param configId 配置 ID
     * @return 审核记录列表
     */
    @Select("SELECT * FROM config_audit WHERE config_id = #{configId} ORDER BY applied_at DESC")
    List<ConfigAudit> selectByConfigId(@Param("configId") Integer configId);

    /**
     * 根据配置键查询审核记录
     * @param configKey 配置键
     * @return 审核记录列表
     */
    @Select("SELECT * FROM config_audit WHERE config_key = #{configKey} ORDER BY applied_at DESC")
    List<ConfigAudit> selectByConfigKey(@Param("configKey") String configKey);

    /**
     * 根据审核状态查询审核记录
     * @param auditStatus 审核状态
     * @return 审核记录列表
     */
    @Select("SELECT * FROM config_audit WHERE audit_status = #{auditStatus} ORDER BY applied_at DESC")
    List<ConfigAudit> selectByAuditStatus(@Param("auditStatus") String auditStatus);

    /**
     * 查询待审核的记录
     * @return 审核记录列表
     */
    @Select("SELECT * FROM config_audit WHERE audit_status = 'pending' ORDER BY priority DESC, applied_at ASC")
    List<ConfigAudit> selectPending();

    /**
     * 根据申请人查询审核记录
     * @param applicantId 申请人 ID
     * @return 审核记录列表
     */
    @Select("SELECT * FROM config_audit WHERE applicant_id = #{applicantId} ORDER BY applied_at DESC")
    List<ConfigAudit> selectByApplicantId(@Param("applicantId") Integer applicantId);

    /**
     * 根据审核人查询审核记录
     * @param auditorId 审核人 ID
     * @return 审核记录列表
     */
    @Select("SELECT * FROM config_audit WHERE auditor_id = #{auditorId} ORDER BY audited_at DESC")
    List<ConfigAudit> selectByAuditorId(@Param("auditorId") Integer auditorId);

    /**
     * 根据审核类型查询审核记录
     * @param auditType 审核类型
     * @return 审核记录列表
     */
    @Select("SELECT * FROM config_audit WHERE audit_type = #{auditType} ORDER BY applied_at DESC")
    List<ConfigAudit> selectByAuditType(@Param("auditType") String auditType);

    /**
     * 查询指定时间范围内的审核记录
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 审核记录列表
     */
    @Select("<script>" +
            "SELECT * FROM config_audit " +
            "WHERE applied_at BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY applied_at DESC" +
            "</script>")
    List<ConfigAudit> selectByTimeRange(@Param("startTime") LocalDateTime startTime,
                                         @Param("endTime") LocalDateTime endTime);

    /**
     * 根据优先级查询待审核记录
     * @param priority 优先级
     * @return 审核记录列表
     */
    @Select("SELECT * FROM config_audit WHERE audit_status = 'pending' AND priority = #{priority} ORDER BY applied_at ASC")
    List<ConfigAudit> selectPendingByPriority(@Param("priority") String priority);

    /**
     * 根据配置 ID 查询最新一条待审核记录
     * @param configId 配置 ID
     * @return 审核记录
     */
    @Select("SELECT * FROM config_audit WHERE config_id = #{configId} AND audit_status = 'pending' ORDER BY applied_at DESC LIMIT 1")
    ConfigAudit selectLatestPendingByConfigId(@Param("configId") Integer configId);

    /**
     * 统计待审核记录数量
     * @return 待审核记录数量
     */
    @Select("SELECT COUNT(*) FROM config_audit WHERE audit_status = 'pending'")
    Integer countPending();

    /**
     * 统计指定配置 ID 的待审核记录数量
     * @param configId 配置 ID
     * @return 待审核记录数量
     */
    @Select("SELECT COUNT(*) FROM config_audit WHERE config_id = #{configId} AND audit_status = 'pending'")
    Integer countPendingByConfigId(@Param("configId") Integer configId);
}
