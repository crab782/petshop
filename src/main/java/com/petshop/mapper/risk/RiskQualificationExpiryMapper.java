package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskQualificationExpiry;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 资质过期 Mapper 接口
 * 用于资质过期预警和提醒的管理
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "资质过期 Mapper", description = "用于资质过期预警和提醒的管理")
public interface RiskQualificationExpiryMapper extends BaseMapper<RiskQualificationExpiry> {

    /**
     * 按预警状态统计过期预警记录
     * 
     * @param warningStatus 预警状态
     * @return 过期预警记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_expiry WHERE warning_status = #{warningStatus}")
    Long countByWarningStatus(@Param("warningStatus") String warningStatus);

    /**
     * 按通知状态统计过期预警记录
     * 
     * @param notifyStatus 通知状态
     * @return 过期预警记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_expiry WHERE notify_status = #{notifyStatus}")
    Long countByNotifyStatus(@Param("notifyStatus") String notifyStatus);

    /**
     * 按时间范围统计过期预警记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 过期预警记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_qualification_expiry WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待处理的过期预警记录
     * 
     * @return 待处理的过期预警记录列表
     */
    @Select("SELECT * FROM risk_qualification_expiry WHERE warning_status = 'PENDING' ORDER BY expiry_time ASC")
    List<RiskQualificationExpiry> selectPendingRecords();

    /**
     * 查询已处理的过期预警记录
     * 
     * @return 已处理的过期预警记录列表
     */
    @Select("SELECT * FROM risk_qualification_expiry WHERE warning_status = 'HANDLED' ORDER BY handled_time DESC")
    List<RiskQualificationExpiry> selectHandledRecords();

    /**
     * 查询已过期的资质预警记录
     * 
     * @param currentTime 当前时间
     * @return 已过期的资质预警记录列表
     */
    @Select("SELECT * FROM risk_qualification_expiry WHERE expiry_time < #{currentTime} " +
            "AND warning_status != 'HANDLED' ORDER BY expiry_time ASC")
    List<RiskQualificationExpiry> selectExpiredRecords(@Param("currentTime") LocalDateTime currentTime);

    /**
     * 查询即将过期的资质预警记录
     * 
     * @param currentTime 当前时间
     * @param days 天数
     * @return 即将过期的资质预警记录列表
     */
    @Select("SELECT * FROM risk_qualification_expiry WHERE expiry_time > #{currentTime} " +
            "AND expiry_time <= DATE_ADD(#{currentTime}, INTERVAL #{days} DAY) " +
            "AND warning_status != 'HANDLED' ORDER BY expiry_time ASC")
    List<RiskQualificationExpiry> selectExpiringSoonRecords(
            @Param("currentTime") LocalDateTime currentTime,
            @Param("days") Integer days);

    /**
     * 按商家 ID 查询过期预警记录
     * 
     * @param merchantId 商家 ID
     * @return 过期预警记录列表
     */
    @Select("SELECT * FROM risk_qualification_expiry WHERE merchant_id = #{merchantId} " +
            "ORDER BY expiry_time ASC")
    List<RiskQualificationExpiry> selectByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 按时间范围和预警状态查询过期预警记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param warningStatus 预警状态
     * @return 过期预警记录列表
     */
    @Select("SELECT * FROM risk_qualification_expiry WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND warning_status = #{warningStatus} ORDER BY expiry_time ASC")
    List<RiskQualificationExpiry> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("warningStatus") String warningStatus);

    /**
     * 统计各预警状态的过期预警数量
     * 
     * @return 预警状态和数量映射
     */
    @Select("SELECT warning_status, COUNT(*) as count FROM risk_qualification_expiry " +
            "GROUP BY warning_status")
    List<Map<String, Object>> groupByWarningStatus();

    /**
     * 统计各通知状态的过期预警数量
     * 
     * @return 通知状态和数量映射
     */
    @Select("SELECT notify_status, COUNT(*) as count FROM risk_qualification_expiry " +
            "GROUP BY notify_status")
    List<Map<String, Object>> groupByNotifyStatus();

    /**
     * 查询未通知的过期预警记录
     * 
     * @return 未通知的过期预警记录列表
     */
    @Select("SELECT * FROM risk_qualification_expiry WHERE notify_status = 'NOT_SENT' " +
            "ORDER BY expiry_time ASC")
    List<RiskQualificationExpiry> selectUnnotifiedRecords();

    /**
     * 查询需要紧急处理的过期预警
     * 
     * @param currentTime 当前时间
     * @param days 天数
     * @return 需要紧急处理的过期预警记录列表
     */
    @Select("SELECT * FROM risk_qualification_expiry WHERE expiry_time <= DATE_ADD(#{currentTime}, INTERVAL #{days} DAY) " +
            "AND warning_status != 'HANDLED' ORDER BY expiry_time ASC")
    List<RiskQualificationExpiry> selectUrgentRecords(
            @Param("currentTime") LocalDateTime currentTime,
            @Param("days") Integer days);

    /**
     * 查询商家的未处理过期预警记录
     * 
     * @param merchantId 商家 ID
     * @return 未处理过期预警记录列表
     */
    @Select("SELECT * FROM risk_qualification_expiry WHERE merchant_id = #{merchantId} " +
            "AND warning_status != 'HANDLED' ORDER BY expiry_time ASC")
    List<RiskQualificationExpiry> selectByMerchantIdAndUnhandled(@Param("merchantId") Long merchantId);
}
