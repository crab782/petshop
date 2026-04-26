package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;

/**
 * 订单统计 DTO
 */
@Data
public class OrderStatisticsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 统计日期
     */
    private LocalDate statisticsDate;

    /**
     * 统计周期：day/week/month/year
     */
    private String period;

    /**
     * 总订单数
     */
    private Integer totalOrders;

    /**
     * 服务预约订单数
     */
    private Integer serviceOrders;

    /**
     * 商品订单数
     */
    private Integer productOrders;

    /**
     * 待处理订单数
     */
    private Integer pendingOrders;

    /**
     * 已确认订单数
     */
    private Integer confirmedOrders;

    /**
     * 已完成订单数
     */
    private Integer completedOrders;

    /**
     * 已取消订单数
     */
    private Integer cancelledOrders;

    /**
     * 已退款订单数
     */
    private Integer refundedOrders;

    /**
     * 订单完成率（%）
     */
    private Double completionRate;

    /**
     * 订单取消率（%）
     */
    private Double cancellationRate;

    /**
     * 平均订单金额
     */
    private Double averageOrderAmount;

    /**
     * 最高订单金额
     */
    private Double maxOrderAmount;

    /**
     * 最低订单金额
     */
    private Double minOrderAmount;

    /**
     * 订单高峰期（小时）
     */
    private Integer peakHour;

    /**
     * 订单低谷期（小时）
     */
    private Integer lowHour;

    /**
     * 环比增长率（%）
     */
    private Double growthRate;

    /**
     * 创建时间
     */
    private java.time.LocalDateTime createdAt;
}
