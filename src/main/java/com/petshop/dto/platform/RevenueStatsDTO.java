package com.petshop.dto.platform;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 营收统计 DTO
 */
@Data
public class RevenueStatsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 总收入
     */
    private BigDecimal totalRevenue;

    /**
     * 服务收入
     */
    private BigDecimal serviceRevenue;

    /**
     * 商品收入
     */
    private BigDecimal productRevenue;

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
     * 平均客单价
     */
    private BigDecimal averageOrderValue;

    /**
     * 环比增长率（%）
     */
    private Double growthRate;

    /**
     * 按日营收统计 (日期 -> 金额)
     */
    private Map<String, BigDecimal> dailyRevenue;

    /**
     * 按周营收统计
     */
    private List<WeeklyRevenueStats> weeklyStats;

    /**
     * 按月营收统计
     */
    private List<MonthlyRevenueStats> monthlyStats;

    /**
     * 收入构成
     */
    private RevenueComposition composition;

    @Data
    public static class WeeklyRevenueStats implements Serializable {
        private static final long serialVersionUID = 1L;
        private String week;
        private BigDecimal revenue;
        private Long orderCount;
    }

    @Data
    public static class MonthlyRevenueStats implements Serializable {
        private static final long serialVersionUID = 1L;
        private String month;
        private BigDecimal revenue;
        private Long orderCount;
    }

    @Data
    public static class RevenueComposition implements Serializable {
        private static final long serialVersionUID = 1L;
        /**
         * 服务收入占比
         */
        private Double servicePercentage;
        /**
         * 商品收入占比
         */
        private Double productPercentage;
    }
}
