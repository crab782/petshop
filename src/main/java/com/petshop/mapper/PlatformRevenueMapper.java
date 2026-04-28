package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.PlatformRevenue;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 平台营收 Mapper 接口
 */
@Mapper
public interface PlatformRevenueMapper extends BaseMapper<PlatformRevenue> {

    /**
     * 按类型统计营收
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各类型营收统计
     */
    @Select("SELECT revenue_type, SUM(actual_revenue) as amount, COUNT(*) as count " +
            "FROM platform_revenue " +
            "WHERE revenue_date BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY revenue_type")
    List<Map<String, Object>> sumByType(@Param("startTime") LocalDateTime startTime,
                                         @Param("endTime") LocalDateTime endTime);

    /**
     * 按日期统计营收
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 每日营收统计
     */
    @Select("SELECT DATE(revenue_date) as date, SUM(actual_revenue) as amount, " +
            "COUNT(*) as order_count, SUM(refund_amount) as refund_amount " +
            "FROM platform_revenue " +
            "WHERE revenue_date BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY DATE(revenue_date) " +
            "ORDER BY date")
    List<Map<String, Object>> sumByDate(@Param("startTime") LocalDateTime startTime,
                                         @Param("endTime") LocalDateTime endTime);

    /**
     * 按商家统计营收
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各商家营收统计
     */
    @Select("SELECT merchant_id, SUM(actual_revenue) as amount, " +
            "COUNT(*) as order_count, SUM(commission_amount) as commission_amount " +
            "FROM platform_revenue " +
            "WHERE revenue_date BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY merchant_id " +
            "ORDER BY amount DESC")
    List<Map<String, Object>> sumByMerchant(@Param("startTime") LocalDateTime startTime,
                                             @Param("endTime") LocalDateTime endTime);

    /**
     * 统计总营收
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 总营收金额
     */
    @Select("SELECT COALESCE(SUM(actual_revenue), 0) FROM platform_revenue " +
            "WHERE revenue_date BETWEEN #{startTime} AND #{endTime}")
    BigDecimal sumTotalRevenue(@Param("startTime") LocalDateTime startTime,
                                @Param("endTime") LocalDateTime endTime);

    /**
     * 统计活跃商家数量
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 活跃商家数量
     */
    @Select("SELECT COUNT(DISTINCT merchant_id) FROM platform_revenue " +
            "WHERE revenue_date BETWEEN #{startTime} AND #{endTime}")
    Integer countActiveMerchants(@Param("startTime") LocalDateTime startTime,
                                  @Param("endTime") LocalDateTime endTime);

    /**
     * 统计订单数量
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @param orderType 订单类型（可选）
     * @return 订单数量
     */
    @Select("<script>" +
            "SELECT COUNT(*) FROM platform_revenue " +
            "WHERE revenue_date BETWEEN #{startTime} AND #{endTime} " +
            "<if test='orderType != null'> AND order_type = #{orderType} </if>" +
            "</script>")
    Integer countOrders(@Param("startTime") LocalDateTime startTime,
                        @Param("endTime") LocalDateTime endTime,
                        @Param("orderType") Integer orderType);

    /**
     * 统计退款金额
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 退款金额
     */
    @Select("SELECT COALESCE(SUM(refund_amount), 0) FROM platform_revenue " +
            "WHERE revenue_date BETWEEN #{startTime} AND #{endTime} AND refund_amount > 0")
    BigDecimal sumRefundAmount(@Param("startTime") LocalDateTime startTime,
                                @Param("endTime") LocalDateTime endTime);

    /**
     * 统计退款订单数量
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 退款订单数量
     */
    @Select("SELECT COUNT(*) FROM platform_revenue " +
            "WHERE revenue_date BETWEEN #{startTime} AND #{endTime} AND refund_amount > 0")
    Integer countRefundOrders(@Param("startTime") LocalDateTime startTime,
                               @Param("endTime") LocalDateTime endTime);
}
