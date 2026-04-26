package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskFakeQualification;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 虚假资质 Mapper 接口
 * 用于识别和记录虚假资质的风险控制
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "虚假资质 Mapper", description = "用于识别和记录虚假资质的风险控制")
public interface RiskFakeQualificationMapper extends BaseMapper<RiskFakeQualification> {

    /**
     * 按检测状态统计虚假资质记录
     * 
     * @param detectionStatus 检测状态
     * @return 虚假资质记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_fake_qualification WHERE detection_status = #{detectionStatus}")
    Long countByDetectionStatus(@Param("detectionStatus") String detectionStatus);

    /**
     * 按资质类型统计虚假资质记录
     * 
     * @param qualificationType 资质类型
     * @return 虚假资质记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_fake_qualification WHERE qualification_type = #{qualificationType}")
    Long countByQualificationType(@Param("qualificationType") String qualificationType);

    /**
     * 按风险等级统计虚假资质记录
     * 
     * @param riskLevel 风险等级
     * @return 虚假资质记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_fake_qualification WHERE risk_level = #{riskLevel}")
    Long countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 按时间范围统计虚假资质记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 虚假资质记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_fake_qualification WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待审核的虚假资质记录
     * 
     * @return 待审核的虚假资质记录列表
     */
    @Select("SELECT * FROM risk_fake_qualification WHERE detection_status = 'PENDING_AUDIT' " +
            "ORDER BY created_at DESC")
    List<RiskFakeQualification> selectPendingAuditRecords();

    /**
     * 查询确认的虚假资质记录
     * 
     * @return 确认的虚假资质记录列表
     */
    @Select("SELECT * FROM risk_fake_qualification WHERE detection_status = 'CONFIRMED' " +
            "ORDER BY created_at DESC")
    List<RiskFakeQualification> selectConfirmedRecords();

    /**
     * 查询高风险虚假资质记录
     * 
     * @return 高风险虚假资质记录列表
     */
    @Select("SELECT * FROM risk_fake_qualification WHERE risk_level IN ('HIGH', 'CRITICAL') " +
            "ORDER BY created_at DESC")
    List<RiskFakeQualification> selectHighRiskRecords();

    /**
     * 按商家 ID 查询虚假资质记录
     * 
     * @param merchantId 商家 ID
     * @return 虚假资质记录列表
     */
    @Select("SELECT * FROM risk_fake_qualification WHERE merchant_id = #{merchantId} " +
            "ORDER BY created_at DESC")
    List<RiskFakeQualification> selectByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 按时间范围和检测状态查询虚假资质记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param detectionStatus 检测状态
     * @return 虚假资质记录列表
     */
    @Select("SELECT * FROM risk_fake_qualification WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND detection_status = #{detectionStatus} ORDER BY created_at DESC")
    List<RiskFakeQualification> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("detectionStatus") String detectionStatus);

    /**
     * 统计各检测状态的虚假资质数量
     * 
     * @return 检测状态和数量映射
     */
    @Select("SELECT detection_status, COUNT(*) as count FROM risk_fake_qualification " +
            "GROUP BY detection_status")
    List<Map<String, Object>> groupByDetectionStatus();

    /**
     * 统计各资质类型的虚假资质数量
     * 
     * @return 资质类型和数量映射
     */
    @Select("SELECT qualification_type, COUNT(*) as count FROM risk_fake_qualification " +
            "GROUP BY qualification_type")
    List<Map<String, Object>> groupByQualificationType();

    /**
     * 统计各风险等级的虚假资质数量
     * 
     * @return 风险等级和数量映射
     */
    @Select("SELECT risk_level, COUNT(*) as count FROM risk_fake_qualification " +
            "GROUP BY risk_level")
    List<Map<String, Object>> groupByRiskLevel();

    /**
     * 查询涉嫌使用虚假资质的商家统计
     * 
     * @return 商家 ID 和虚假资质数量映射
     */
    @Select("SELECT merchant_id, COUNT(*) as fake_count FROM risk_fake_qualification " +
            "WHERE detection_status = 'CONFIRMED' GROUP BY merchant_id ORDER BY fake_count DESC")
    List<Map<String, Object>> countByMerchantId();

    /**
     * 查询待处理的虚假资质举报
     * 
     * @return 待处理的虚假资质举报列表
     */
    @Select("SELECT * FROM risk_fake_qualification WHERE is_reported = 1 " +
            "AND detection_status = 'PENDING_AUDIT' ORDER BY created_at DESC")
    List<RiskFakeQualification> selectReportedRecords();

    /**
     * 查询已处理的虚假资质记录
     * 
     * @return 已处理的虚假资质记录列表
     */
    @Select("SELECT * FROM risk_fake_qualification WHERE handle_status = 'HANDLED' " +
            "ORDER BY handled_time DESC")
    List<RiskFakeQualification> selectHandledRecords();
}
