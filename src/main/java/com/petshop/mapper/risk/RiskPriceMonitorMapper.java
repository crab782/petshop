package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskPriceMonitor;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 价格监控记录 Mapper 接口
 * 用于价格监控记录的管理和查询
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "价格监控 Mapper", description = "用于价格监控记录的管理和查询")
public interface RiskPriceMonitorMapper extends BaseMapper<RiskPriceMonitor> {

    /**
     * 根据商品 ID 查询监控记录
     * 
     * @param productId 商品 ID
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE product_id = #{productId} " +
            "ORDER BY created_at DESC LIMIT 10")
    List<RiskPriceMonitor> selectByProductId(@Param("productId") Integer productId);

    /**
     * 根据商家 ID 查询监控记录
     * 
     * @param merchantId 商家 ID
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE merchant_id = #{merchantId} " +
            "ORDER BY created_at DESC")
    List<RiskPriceMonitor> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据异常类型查询监控记录
     * 
     * @param abnormalType 异常类型
     * @param status 状态
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE abnormal_type = #{abnormalType} " +
            "AND status = #{status} ORDER BY created_at DESC")
    List<RiskPriceMonitor> selectByAbnormalType(
            @Param("abnormalType") String abnormalType,
            @Param("status") String status);

    /**
     * 查询待处理的监控记录
     * 
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE status = 'pending' " +
            "ORDER BY abnormal_level DESC, created_at ASC")
    List<RiskPriceMonitor> selectPendingRecords();

    /**
     * 查询自动拦截的记录
     * 
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE auto_blocked = TRUE " +
            "ORDER BY created_at DESC")
    List<RiskPriceMonitor> selectAutoBlockedRecords();

    /**
     * 查询异常级别为 critical 的记录
     * 
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE abnormal_level = 'critical' " +
            "AND status != 'resolved' ORDER BY created_at DESC")
    List<RiskPriceMonitor> selectCriticalRecords();

    /**
     * 按时间范围查询监控记录
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param abnormalType 异常类型
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "AND (#{abnormalType} IS NULL OR abnormal_type = #{abnormalType}) " +
            "ORDER BY created_at DESC")
    List<RiskPriceMonitor> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("abnormalType") String abnormalType);

    /**
     * 按异常级别统计数量
     * 
     * @return 统计信息
     */
    @Select("SELECT abnormal_level, COUNT(*) as count FROM risk_price_monitor " +
            "WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) " +
            "GROUP BY abnormal_level")
    List<Map<String, Object>> countByAbnormalLevel();

    /**
     * 按异常类型统计数量
     * 
     * @return 统计信息
     */
    @Select("SELECT abnormal_type, COUNT(*) as count FROM risk_price_monitor " +
            "WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) " +
            "GROUP BY abnormal_type")
    List<Map<String, Object>> countByAbnormalType();

    /**
     * 按状态统计数量
     * 
     * @return 统计信息
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_price_monitor GROUP BY status")
    List<Map<String, Object>> countByStatus();

    /**
     * 按商家统计异常价格数量
     * 
     * @param days 天数
     * @return 统计信息
     */
    @Select("SELECT merchant_id, COUNT(*) as count, " +
            "SUM(CASE WHEN auto_blocked = TRUE THEN 1 ELSE 0 END) as blocked_count " +
            "FROM risk_price_monitor WHERE created_at >= DATE_SUB(NOW(), INTERVAL #{days} DAY) " +
            "GROUP BY merchant_id ORDER BY count DESC LIMIT 20")
    List<Map<String, Object>> countByMerchant(@Param("days") Integer days);

    /**
     * 查询价格偏差率最高的记录
     * 
     * @param limit 限制数量
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE price_deviation IS NOT NULL " +
            "ORDER BY ABS(price_deviation) DESC LIMIT #{limit}")
    List<RiskPriceMonitor> selectTopDeviationRecords(@Param("limit") Integer limit);

    /**
     * 统计今日新增监控记录
     * 
     * @return 数量
     */
    @Select("SELECT COUNT(*) FROM risk_price_monitor WHERE created_at >= CURDATE()")
    Long countTodayRecords();

    /**
     * 统计今日自动拦截数量
     * 
     * @return 数量
     */
    @Select("SELECT COUNT(*) FROM risk_price_monitor WHERE auto_blocked = TRUE " +
            "AND created_at >= CURDATE()")
    Long countTodayBlocked();

    /**
     * 查询 1 元秒杀记录
     * 
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE abnormal_type = 'flash_sale' " +
            "AND current_price = 1.00 ORDER BY created_at DESC")
    List<RiskPriceMonitor> selectFlashSaleRecords();

    /**
     * 查询价格欺诈记录
     * 
     * @return 监控记录列表
     */
    @Select("SELECT * FROM risk_price_monitor WHERE abnormal_type = 'price_fraud' " +
            "AND status != 'resolved' ORDER BY price_deviation DESC")
    List<RiskPriceMonitor> selectPriceFraudRecords();

    /**
     * 按处理状态和时间范围统计
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 统计信息
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_price_monitor " +
            "WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY status")
    List<Map<String, Object>> countByStatusAndTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
