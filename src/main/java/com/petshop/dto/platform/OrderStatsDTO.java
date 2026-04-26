package com.petshop.dto.platform;

import lombok.Data;

import java.io.Serializable;
import java.util.Map;

/**
 * 订单统计 DTO
 */
@Data
public class OrderStatsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 订单总数
     */
    private Long totalOrders;

    /**
     * 服务订单数
     */
    private Long serviceOrderCount;

    /**
     * 商品订单数
     */
    private Long productOrderCount;

    /**
     * 待处理订单数
     */
    private Long pendingOrders;

    /**
     * 已完成订单数
     */
    private Long completedOrders;

    /**
     * 已取消订单数
     */
    private Long cancelledOrders;

    /**
     * 订单完成率（%）
     */
    private Double completionRate;

    /**
     * 订单取消率（%）
     */
    private Double cancellationRate;

    /**
     * 状态分布
     */
    private Map<String, Long> statusDistribution;

    /**
     * 类型分布
     */
    private Map<String, Long> typeDistribution;

    /**
     * 按日订单统计 (日期 -> 数量)
     */
    private Map<String, Long> dailyOrders;

    /**
     * 按时段订单分布 (小时 -> 数量)
     */
    private Map<Integer, Long> hourlyDistribution;
}
