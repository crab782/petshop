package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskQualificationRecord;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 资质记录 Mapper 接口
 * 用于商家资质的管理和查询
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "资质记录 Mapper", description = "用于商家资质的管理和查询")
public interface RiskQualificationRecordMapper extends BaseMapper<RiskQualificationRecord> {

    /**
     * 按资质类型统计资质记录
     * 
     * @param qualificationType 资质类型
     * @return 资质记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_record WHERE qualification_type = #{qualificationType}")
    Long countByQualificationType(@Param("qualificationType") String qualificationType);

    /**
     * 按审核状态统计资质记录
     * 
     * @param auditStatus 审核状态
     * @return 资质记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_record WHERE audit_status = #{auditStatus}")
    Long countByAuditStatus(@Param("auditStatus") String auditStatus);

    /**
     * 按资质状态统计资质记录
     * 
     * @param status 资质状态
     * @return 资质记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_record WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    /**
     * 按时间范围统计资质记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 资质记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_record WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 按商家 ID 统计资质记录
     * 
     * @param merchantId 商家 ID
     * @return 资质记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_record WHERE merchant_id = #{merchantId}")
    Long countByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 查询待审核的资质记录
     * 
     * @return 待审核的资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_record WHERE audit_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskQualificationRecord> selectPendingRecords();

    /**
     * 查询审核通过的资质记录
     * 
     * @return 审核通过的资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_record WHERE audit_status = 'APPROVED' AND status = 'VALID' ORDER BY created_at DESC")
    List<RiskQualificationRecord> selectApprovedRecords();

    /**
     * 查询审核拒绝的资质记录
     * 
     * @return 审核拒绝的资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_record WHERE audit_status = 'REJECTED' ORDER BY created_at DESC")
    List<RiskQualificationRecord> selectRejectedRecords();

    /**
     * 查询已过期的资质记录
     * 
     * @param currentTime 当前时间
     * @return 已过期的资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_record WHERE expiry_time IS NOT NULL " +
            "AND expiry_time < #{currentTime} AND status = 'VALID'")
    List<RiskQualificationRecord> selectExpiredRecords(@Param("currentTime") LocalDateTime currentTime);

    /**
     * 按商家 ID 查询资质记录
     * 
     * @param merchantId 商家 ID
     * @return 资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_record WHERE merchant_id = #{merchantId} " +
            "ORDER BY created_at DESC")
    List<RiskQualificationRecord> selectByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 按时间范围和审核状态查询资质记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param auditStatus 审核状态
     * @return 资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_record WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND audit_status = #{auditStatus} ORDER BY created_at DESC")
    List<RiskQualificationRecord> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("auditStatus") String auditStatus);

    /**
     * 统计各资质类型的资质数量
     * 
     * @return 资质类型和数量映射
     */
    @Select("SELECT qualification_type, COUNT(*) as count FROM risk_qualification_record " +
            "GROUP BY qualification_type")
    List<Map<String, Object>> groupByQualificationType();

    /**
     * 统计各审核状态的资质数量
     * 
     * @return 审核状态和数量映射
     */
    @Select("SELECT audit_status, COUNT(*) as count FROM risk_qualification_record " +
            "GROUP BY audit_status")
    List<Map<String, Object>> groupByAuditStatus();

    /**
     * 统计各资质状态的资质数量
     * 
     * @return 资质状态和数量映射
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_qualification_record " +
            "GROUP BY status")
    List<Map<String, Object>> groupByStatus();

    /**
     * 查询商家的有效资质记录
     * 
     * @param merchantId 商家 ID
     * @return 有效资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_record WHERE merchant_id = #{merchantId} " +
            "AND status = 'VALID' AND (expiry_time IS NULL OR expiry_time > NOW()) " +
            "ORDER BY created_at DESC")
    List<RiskQualificationRecord> selectValidRecordsByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 查询即将过期的资质记录
     * 
     * @param currentTime 当前时间
     * @param days 天数
     * @return 即将过期的资质记录列表
     */
    @Select("SELECT * FROM risk_qualification_record WHERE expiry_time IS NOT NULL " +
            "AND expiry_time > #{currentTime} AND expiry_time <= DATE_ADD(#{currentTime}, INTERVAL #{days} DAY) " +
            "AND status = 'VALID'")
    List<RiskQualificationRecord> selectExpiringSoonRecords(
            @Param("currentTime") LocalDateTime currentTime,
            @Param("days") Integer days);
}
