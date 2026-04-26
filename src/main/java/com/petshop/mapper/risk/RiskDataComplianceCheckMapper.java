package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskDataComplianceCheck;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 数据合规检查 Mapper 接口
 * 用于数据合规性检查和审计
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "数据合规检查 Mapper", description = "用于数据合规性检查和审计")
public interface RiskDataComplianceCheckMapper extends BaseMapper<RiskDataComplianceCheck> {

    /**
     * 按合规状态统计检查记录
     * 
     * @param complianceStatus 合规状态
     * @return 检查记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_compliance_check WHERE compliance_status = #{complianceStatus}")
    Long countByComplianceStatus(@Param("complianceStatus") String complianceStatus);

    /**
     * 按检查类型统计检查记录
     * 
     * @param checkType 检查类型
     * @return 检查记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_compliance_check WHERE check_type = #{checkType}")
    Long countByCheckType(@Param("checkType") String checkType);

    /**
     * 按风险等级统计检查记录
     * 
     * @param riskLevel 风险等级
     * @return 检查记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_compliance_check WHERE risk_level = #{riskLevel}")
    Long countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 按时间范围统计检查记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 检查记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_data_compliance_check WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询不合规的检查记录
     * 
     * @return 不合规的检查记录列表
     */
    @Select("SELECT * FROM risk_data_compliance_check WHERE compliance_status = 'NON_COMPLIANT' " +
            "ORDER BY created_at DESC")
    List<RiskDataComplianceCheck> selectNonCompliantRecords();

    /**
     * 查询待整改的检查记录
     * 
     * @return 待整改的检查记录列表
     */
    @Select("SELECT * FROM risk_data_compliance_check WHERE rectification_status = 'PENDING' " +
            "ORDER BY created_at DESC")
    List<RiskDataComplianceCheck> selectPendingRectificationRecords();

    /**
     * 查询高风险不合规记录
     * 
     * @return 高风险不合规记录列表
     */
    @Select("SELECT * FROM risk_data_compliance_check WHERE risk_level IN ('HIGH', 'CRITICAL') " +
            "AND compliance_status = 'NON_COMPLIANT' ORDER BY created_at DESC")
    List<RiskDataComplianceCheck> selectHighRiskNonCompliantRecords();

    /**
     * 按数据类型查询检查记录
     * 
     * @param dataType 数据类型
     * @return 检查记录列表
     */
    @Select("SELECT * FROM risk_data_compliance_check WHERE data_type = #{dataType} " +
            "ORDER BY created_at DESC")
    List<RiskDataComplianceCheck> selectByDataType(@Param("dataType") String dataType);

    /**
     * 按时间范围和合规状态查询检查记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param complianceStatus 合规状态
     * @return 检查记录列表
     */
    @Select("SELECT * FROM risk_data_compliance_check WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND compliance_status = #{complianceStatus} ORDER BY created_at DESC")
    List<RiskDataComplianceCheck> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("complianceStatus") String complianceStatus);

    /**
     * 统计各合规状态的检查数量
     * 
     * @return 合规状态和数量映射
     */
    @Select("SELECT compliance_status, COUNT(*) as count FROM risk_data_compliance_check " +
            "GROUP BY compliance_status")
    List<Map<String, Object>> groupByComplianceStatus();

    /**
     * 统计各检查类型的检查数量
     * 
     * @return 检查类型和数量映射
     */
    @Select("SELECT check_type, COUNT(*) as count FROM risk_data_compliance_check " +
            "GROUP BY check_type")
    List<Map<String, Object>> groupByCheckType();

    /**
     * 统计各风险等级的检查数量
     * 
     * @return 风险等级和数量映射
     */
    @Select("SELECT risk_level, COUNT(*) as count FROM risk_data_compliance_check " +
            "GROUP BY risk_level")
    List<Map<String, Object>> groupByRiskLevel();

    /**
     * 查询最近的检查记录
     * 
     * @param limit 限制数量
     * @return 检查记录列表
     */
    @Select("SELECT * FROM risk_data_compliance_check ORDER BY created_at DESC LIMIT #{limit}")
    List<RiskDataComplianceCheck> selectRecentRecords(@Param("limit") Integer limit);

    /**
     * 查询已完成整改的记录
     * 
     * @return 已完成整改的记录列表
     */
    @Select("SELECT * FROM risk_data_compliance_check WHERE rectification_status = 'COMPLETED' " +
            "ORDER BY rectification_completed_time DESC")
    List<RiskDataComplianceCheck> selectCompletedRectificationRecords();

    /**
     * 查询逾期未整改的记录
     * 
     * @param currentTime 当前时间
     * @return 逾期未整改的记录列表
     */
    @Select("SELECT * FROM risk_data_compliance_check WHERE rectification_deadline IS NOT NULL " +
            "AND rectification_deadline < #{currentTime} " +
            "AND rectification_status != 'COMPLETED' ORDER BY rectification_deadline ASC")
    List<RiskDataComplianceCheck> selectOverdueRectificationRecords(@Param("currentTime") LocalDateTime currentTime);
}
