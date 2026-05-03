package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskBrushOrderDetection;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 刷单检测 Mapper 接口
 * 用于刷单检测记录的管理和查询
 *
 * @author PetShop
 * @since 2026-04-27
 */
@Mapper
@Tag(name = "刷单检测 Mapper", description = "用于刷单检测记录的管理和查询")
public interface BrushOrderDetectionMapper extends BaseMapper<RiskBrushOrderDetection> {

    /**
     * 按检测类型统计
     *
     * @param detectionType 检测类型
     * @return 记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_order_detection WHERE detection_type = #{detectionType}")
    Long countByDetectionType(@Param("detectionType") String detectionType);

    /**
     * 按状态统计
     *
     * @param status 状态
     * @return 记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_order_detection WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    /**
     * 按 IP 地址统计
     *
     * @param ipAddress IP 地址
     * @return 记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_order_detection WHERE ip_address = #{ipAddress}")
    Long countByIpAddress(@Param("ipAddress") String ipAddress);

    /**
     * 按设备 ID 统计
     *
     * @param deviceId 设备 ID
     * @return 记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_order_detection WHERE device_id = #{deviceId}")
    Long countByDeviceId(@Param("deviceId") String deviceId);

    /**
     * 按用户 ID 统计
     *
     * @param userId 用户 ID
     * @return 记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_order_detection WHERE user_id = #{userId}")
    Long countByUserId(@Param("userId") Integer userId);

    /**
     * 查询待处理的刷单检测记录
     *
     * @return 待处理记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE status = 'pending' " +
            "ORDER BY confidence_score DESC, created_at ASC")
    List<RiskBrushOrderDetection> selectPendingDetections();

    /**
     * 查询高风险刷单检测记录（置信度>=80）
     *
     * @return 高风险记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE confidence_score >= 80 " +
            "ORDER BY confidence_score DESC")
    List<RiskBrushOrderDetection> selectHighRiskDetections();

    /**
     * 按 IP 地址查询刷单检测记录
     *
     * @param ipAddress IP 地址
     * @return 记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE ip_address = #{ipAddress} " +
            "ORDER BY created_at DESC")
    List<RiskBrushOrderDetection> selectByIpAddress(@Param("ipAddress") String ipAddress);

    /**
     * 按设备 ID 查询刷单检测记录
     *
     * @param deviceId 设备 ID
     * @return 记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE device_id = #{deviceId} " +
            "ORDER BY created_at DESC")
    List<RiskBrushOrderDetection> selectByDeviceId(@Param("deviceId") String deviceId);

    /**
     * 按时间范围查询刷单检测记录
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY created_at DESC")
    List<RiskBrushOrderDetection> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计各检测类型的记录数量
     *
     * @return 检测类型和数量映射
     */
    @Select("SELECT detection_type, COUNT(*) as count FROM risk_brush_order_detection " +
            "GROUP BY detection_type")
    List<Map<String, Object>> groupByDetectionType();

    /**
     * 统计各状态的记录数量
     *
     * @return 状态和数量映射
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_brush_order_detection " +
            "GROUP BY status")
    List<Map<String, Object>> groupByStatus();

    /**
     * 查询同一 IP 的多个用户下单记录
     *
     * @param ipAddress IP 地址
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE ip_address = #{ipAddress} " +
            "AND created_at BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY created_at DESC")
    List<RiskBrushOrderDetection> selectByIpAndTimeRange(
            @Param("ipAddress") String ipAddress,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询置信度高于指定值的记录
     *
     * @param confidenceScore 置信度阈值
     * @return 记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE confidence_score >= #{confidenceScore} " +
            "ORDER BY confidence_score DESC")
    List<RiskBrushOrderDetection> selectByConfidenceScore(@Param("confidenceScore") BigDecimal confidenceScore);

    /**
     * 统计每日刷单检测数量
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 日期和数量映射
     */
    @Select("SELECT DATE(created_at) as date, COUNT(*) as count FROM risk_brush_order_detection " +
            "WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY DATE(created_at) ORDER BY date")
    List<Map<String, Object>> countByDate(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
