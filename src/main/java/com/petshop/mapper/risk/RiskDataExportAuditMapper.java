package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskDataExportAudit;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 数据导出审核 Mapper 接口
 * 用于数据导出申请的审核和管理
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "数据导出审核 Mapper", description = "用于数据导出申请的审核和管理")
public interface RiskDataExportAuditMapper extends BaseMapper<RiskDataExportAudit> {

    /**
     * 按审核状态统计导出审核记录
     * 
     * @param auditStatus 审核状态
     * @return 导出审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_export_audit WHERE audit_status = #{auditStatus}")
    Long countByAuditStatus(@Param("auditStatus") String auditStatus);

    /**
     * 按数据类型统计导出审核记录
     * 
     * @param dataType 数据类型
     * @return 导出审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_export_audit WHERE data_type = #{dataType}")
    Long countByDataType(@Param("dataType") String dataType);

    /**
     * 按用户 ID 统计导出审核记录
     * 
     * @param userId 用户 ID
     * @return 导出审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_export_audit WHERE user_id = #{userId}")
    Long countByUserId(@Param("userId") Long userId);

    /**
     * 按时间范围统计导出审核记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 导出审核记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_export_audit WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待审核的导出申请
     * 
     * @return 待审核的导出申请列表
     */
    @Select("SELECT * FROM risk_data_export_audit WHERE audit_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskDataExportAudit> selectPendingRecords();

    /**
     * 查询审核通过的导出申请
     * 
     * @return 审核通过的导出申请列表
     */
    @Select("SELECT * FROM risk_data_export_audit WHERE audit_status = 'APPROVED' ORDER BY created_at DESC")
    List<RiskDataExportAudit> selectApprovedRecords();

    /**
     * 查询审核拒绝的导出申请
     * 
     * @return 审核拒绝的导出申请列表
     */
    @Select("SELECT * FROM risk_data_export_audit WHERE audit_status = 'REJECTED' ORDER BY created_at DESC")
    List<RiskDataExportAudit> selectRejectedRecords();

    /**
     * 按用户 ID 查询导出审核记录
     * 
     * @param userId 用户 ID
     * @return 导出审核记录列表
     */
    @Select("SELECT * FROM risk_data_export_audit WHERE user_id = #{userId} " +
            "ORDER BY created_at DESC")
    List<RiskDataExportAudit> selectByUserId(@Param("userId") Long userId);

    /**
     * 按时间范围和审核状态查询导出审核记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param auditStatus 审核状态
     * @return 导出审核记录列表
     */
    @Select("SELECT * FROM risk_data_export_audit WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND audit_status = #{auditStatus} ORDER BY created_at DESC")
    List<RiskDataExportAudit> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("auditStatus") String auditStatus);

    /**
     * 统计各审核状态的导出申请数量
     * 
     * @return 审核状态和数量映射
     */
    @Select("SELECT audit_status, COUNT(*) as count FROM risk_data_export_audit " +
            "GROUP BY audit_status")
    List<Map<String, Object>> groupByAuditStatus();

    /**
     * 统计各数据类型的导出申请数量
     * 
     * @return 数据类型和数量映射
     */
    @Select("SELECT data_type, COUNT(*) as count FROM risk_data_export_audit " +
            "GROUP BY data_type")
    List<Map<String, Object>> groupByDataType();

    /**
     * 统计各用户的导出申请数量
     * 
     * @return 用户 ID 和数量映射
     */
    @Select("SELECT user_id, COUNT(*) as count FROM risk_data_export_audit " +
            "GROUP BY user_id ORDER BY count DESC")
    List<Map<String, Object>> groupByUserId();

    /**
     * 查询用户的待审核导出申请
     * 
     * @param userId 用户 ID
     * @return 待审核导出申请列表
     */
    @Select("SELECT * FROM risk_data_export_audit WHERE user_id = #{userId} " +
            "AND audit_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskDataExportAudit> selectByUserIdAndPending(@Param("userId") Long userId);

    /**
     * 查询大数据量的导出申请（记录数超过阈值）
     * 
     * @param threshold 记录数阈值
     * @return 大数据量导出申请列表
     */
    @Select("SELECT * FROM risk_data_export_audit WHERE record_count >= #{threshold} " +
            "ORDER BY record_count DESC")
    List<RiskDataExportAudit> selectLargeVolumeExports(@Param("threshold") Integer threshold);

    /**
     * 查询已完成的导出记录
     * 
     * @return 已完成的导出记录列表
     */
    @Select("SELECT * FROM risk_data_export_audit WHERE export_status = 'COMPLETED' " +
            "ORDER BY completed_time DESC")
    List<RiskDataExportAudit> selectCompletedExports();
}
