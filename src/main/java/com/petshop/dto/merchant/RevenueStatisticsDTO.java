package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 营收统计 DTO
 */
@Data
public class RevenueStatisticsDTO implements Serializable {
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
     * 服务收入
     */
    private BigDecimal serviceRevenue;

    /**
     * 商品收入
     */
    private BigDecimal productRevenue;

    /**
     * 总收入
     */
    private BigDecimal totalRevenue;

    /**
     * 服务订单数
     */
    private Integer serviceOrderCount;

    /**
     * 商品订单数
     */
    private Integer productOrderCount;

    /**
     * 总订单数
     */
    private Integer totalOrderCount;

    /**
     * 平均客单价
     */
    private BigDecimal averageOrderValue;

    /**
     * 退款金额
     */
    private BigDecimal refundAmount;

    /**
     * 退款订单数
     */
    private Integer refundOrderCount;

    /**
     * 实收金额
     */
    private BigDecimal actualRevenue;

    /**
     * 环比增长率（%）
     */
    private BigDecimal growthRate;

    /**
     * 同比增长率（%）
     */
    private BigDecimal yearOverYearGrowth;

    /**
     * 目标完成率（%）
     */
    private BigDecimal targetCompletionRate;

    /**
     * 目标金额
     */
    private BigDecimal targetAmount;

    /**
     * 创建时间
     */
    private java.time.LocalDateTime createdAt;
}
