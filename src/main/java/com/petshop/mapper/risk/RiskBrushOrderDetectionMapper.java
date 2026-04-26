package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskBrushOrderDetection;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 刷单检测 Mapper 接口
 * 用于识别和记录刷单行为的风险控制
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "刷单检测 Mapper", description = "用于识别和记录刷单行为的风险控制")
public interface RiskBrushOrderDetectionMapper extends BaseMapper<RiskBrushOrderDetection> {

    /**
     * 按用户 ID 统计刷单检测记录
     * 
     * @param userId 用户 ID
     * @return 刷单检测记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_order_detection WHERE user_id = #{userId}")
    Long countByUserId(@Param("userId") Long userId);

    /**
     * 按检测状态统计刷单记录
     * 
     * @param detectionStatus 检测状态
     * @return 刷单检测记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_order_detection WHERE detection_status = #{detectionStatus}")
    Long countByDetectionStatus(@Param("detectionStatus") String detectionStatus);

    /**
     * 按时间范围统计刷单检测记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 刷单检测记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_brush_order_detection WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询疑似刷单的用户统计
     * 
     * @return 用户 ID 和刷单次数映射
     */
    @Select("SELECT user_id, COUNT(*) as brush_count FROM risk_brush_order_detection " +
            "WHERE detection_status = 'SUSPECTED' GROUP BY user_id ORDER BY brush_count DESC")
    List<Map<String, Object>> countSuspectedUsers();

    /**
     * 查询确认刷单的用户统计
     * 
     * @return 用户 ID 和刷单次数映射
     */
    @Select("SELECT user_id, COUNT(*) as brush_count FROM risk_brush_order_detection " +
            "WHERE detection_status = 'CONFIRMED' GROUP BY user_id ORDER BY brush_count DESC")
    List<Map<String, Object>> countConfirmedUsers();

    /**
     * 查询待审核的刷单检测记录
     * 
     * @return 待审核的刷单检测记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE detection_status = 'PENDING_AUDIT' " +
            "ORDER BY created_at DESC")
    List<RiskBrushOrderDetection> selectPendingAuditRecords();

    /**
     * 按订单 ID 查询刷单检测记录
     * 
     * @param orderId 订单 ID
     * @return 刷单检测记录
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE order_id = #{orderId}")
    RiskBrushOrderDetection selectByOrderId(@Param("orderId") Long orderId);

    /**
     * 查询高风险刷单记录
     * 
     * @param riskScore 风险分数阈值
     * @return 高风险刷单记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE risk_score >= #{riskScore} " +
            "ORDER BY risk_score DESC")
    List<RiskBrushOrderDetection> selectHighRiskRecords(@Param("riskScore") Integer riskScore);

    /**
     * 按时间范围和状态查询刷单检测记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param detectionStatus 检测状态
     * @return 刷单检测记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND detection_status = #{detectionStatus} ORDER BY created_at DESC")
    List<RiskBrushOrderDetection> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("detectionStatus") String detectionStatus);

    /**
     * 统计各检测状态的刷单记录数量
     * 
     * @return 检测状态和数量映射
     */
    @Select("SELECT detection_status, COUNT(*) as count FROM risk_brush_order_detection " +
            "GROUP BY detection_status")
    List<Map<String, Object>> groupByDetectionStatus();

    /**
     * 查询用户的刷单检测记录
     * 
     * @param userId 用户 ID
     * @param detectionStatus 检测状态
     * @return 刷单检测记录列表
     */
    @Select("SELECT * FROM risk_brush_order_detection WHERE user_id = #{userId} " +
            "AND detection_status = #{detectionStatus} ORDER BY created_at DESC")
    List<RiskBrushOrderDetection> selectByUserIdAndStatus(
            @Param("userId") Long userId,
            @Param("detectionStatus") String detectionStatus);
}
