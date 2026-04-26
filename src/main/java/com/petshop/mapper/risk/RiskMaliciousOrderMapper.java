package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskMaliciousOrder;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 恶意订单 Mapper 接口
 * 用于识别和记录恶意订单行为的风险控制
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "恶意订单 Mapper", description = "用于识别和记录恶意订单行为的风险控制")
public interface RiskMaliciousOrderMapper extends BaseMapper<RiskMaliciousOrder> {

    /**
     * 按用户 ID 统计恶意订单记录
     * 
     * @param userId 用户 ID
     * @return 恶意订单记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_malicious_order WHERE user_id = #{userId}")
    Long countByUserId(@Param("userId") Long userId);

    /**
     * 按订单类型统计恶意订单
     * 
     * @param orderType 订单类型
     * @return 恶意订单记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_malicious_order WHERE order_type = #{orderType}")
    Long countByOrderType(@Param("orderType") String orderType);

    /**
     * 按恶意类型统计恶意订单
     * 
     * @param maliciousType 恶意类型
     * @return 恶意订单记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_malicious_order WHERE malicious_type = #{maliciousType}")
    Long countByMaliciousType(@Param("maliciousType") String maliciousType);

    /**
     * 按处理状态统计恶意订单
     * 
     * @param handleStatus 处理状态
     * @return 恶意订单记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_malicious_order WHERE handle_status = #{handleStatus}")
    Long countByHandleStatus(@Param("handleStatus") String handleStatus);

    /**
     * 按时间范围统计恶意订单
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 恶意订单记录数量
     */
    @Select("SELECT COUNT(*) FROM risk_malicious_order WHERE created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待处理的恶意订单
     * 
     * @return 待处理的恶意订单列表
     */
    @Select("SELECT * FROM risk_malicious_order WHERE handle_status = 'PENDING' ORDER BY created_at DESC")
    List<RiskMaliciousOrder> selectPendingRecords();

    /**
     * 查询确认的恶意订单
     * 
     * @return 确认的恶意订单列表
     */
    @Select("SELECT * FROM risk_malicious_order WHERE handle_status = 'CONFIRMED' ORDER BY created_at DESC")
    List<RiskMaliciousOrder> selectConfirmedRecords();

    /**
     * 按订单 ID 查询恶意订单记录
     * 
     * @param orderId 订单 ID
     * @return 恶意订单记录
     */
    @Select("SELECT * FROM risk_malicious_order WHERE order_id = #{orderId}")
    RiskMaliciousOrder selectByOrderId(@Param("orderId") Long orderId);

    /**
     * 查询高风险恶意订单
     * 
     * @param riskLevel 风险等级
     * @return 高风险恶意订单列表
     */
    @Select("SELECT * FROM risk_malicious_order WHERE risk_level IN ('HIGH', 'CRITICAL') " +
            "ORDER BY created_at DESC")
    List<RiskMaliciousOrder> selectHighRiskRecords(@Param("riskLevel") String riskLevel);

    /**
     * 按时间范围和处理状态查询恶意订单
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param handleStatus 处理状态
     * @return 恶意订单列表
     */
    @Select("SELECT * FROM risk_malicious_order WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND handle_status = #{handleStatus} ORDER BY created_at DESC")
    List<RiskMaliciousOrder> selectByTimeRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("handleStatus") String handleStatus);

    /**
     * 统计各恶意类型的订单数量
     * 
     * @return 恶意类型和数量映射
     */
    @Select("SELECT malicious_type, COUNT(*) as count FROM risk_malicious_order " +
            "GROUP BY malicious_type")
    List<Map<String, Object>> groupByMaliciousType();

    /**
     * 统计各处理状态的订单数量
     * 
     * @return 处理状态和数量映射
     */
    @Select("SELECT handle_status, COUNT(*) as count FROM risk_malicious_order " +
            "GROUP BY handle_status")
    List<Map<String, Object>> groupByHandleStatus();

    /**
     * 查询用户的恶意订单记录
     * 
     * @param userId 用户 ID
     * @param handleStatus 处理状态
     * @return 恶意订单记录列表
     */
    @Select("SELECT * FROM risk_malicious_order WHERE user_id = #{userId} " +
            "AND handle_status = #{handleStatus} ORDER BY created_at DESC")
    List<RiskMaliciousOrder> selectByUserIdAndStatus(
            @Param("userId") Long userId,
            @Param("handleStatus") String handleStatus);

    /**
     * 查询关联商家的恶意订单统计
     * 
     * @return 商家 ID 和恶意订单数量映射
     */
    @Select("SELECT merchant_id, COUNT(*) as malicious_count FROM risk_malicious_order " +
            "GROUP BY merchant_id ORDER BY malicious_count DESC")
    List<Map<String, Object>> countByMerchantId();
}
