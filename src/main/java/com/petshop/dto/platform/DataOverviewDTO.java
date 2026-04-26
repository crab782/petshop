package com.petshop.dto.platform;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 数据概览 DTO
 */
@Data
public class DataOverviewDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 总用户数
     */
    private Long totalUsers;

    /**
     * 今日新增用户
     */
    private Integer todayNewUsers;

    /**
     * 总商家数
     */
    private Long totalMerchants;

    /**
     * 待审核商家数
     */
    private Integer pendingMerchants;

    /**
     * 今日订单数（服务 + 商品）
     */
    private Integer todayOrders;

    /**
     * 今日服务订单数
     */
    private Integer todayServiceOrders;

    /**
     * 今日商品订单数
     */
    private Integer todayProductOrders;

    /**
     * 本月营收
     */
    private BigDecimal monthRevenue;

    /**
     * 本月服务收入
     */
    private BigDecimal monthServiceRevenue;

    /**
     * 本月商品收入
     */
    private BigDecimal monthProductRevenue;

    /**
     * 总订单数
     */
    private Long totalOrders;

    /**
     * 总评价数
     */
    private Long totalReviews;

    /**
     * 平均评分
     */
    private Double averageRating;

    /**
     * 活跃商家数（近 7 天有订单）
     */
    private Integer activeMerchants;

    /**
     * 活跃用户数（近 7 天有订单）
     */
    private Integer activeUsers;
}
