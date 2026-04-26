package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 复购统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RepurchaseStatsDTO {
    
    /**
     * 统计周期类型：day-按日，week-按周，month-按月，year-按年
     */
    private String periodType;
    
    /**
     * 统计开始时间
     */
    private LocalDateTime startTime;
    
    /**
     * 统计结束时间
     */
    private LocalDateTime endTime;
    
    /**
     * 总客户数
     */
    private Long totalCustomers;
    
    /**
     * 购买客户数（至少购买一次的客户）
     */
    private Long purchasingCustomers;
    
    /**
     * 复购客户数（购买 2 次及以上的客户）
     */
    private Long repurchaseCustomers;
    
    /**
     * 复购率（复购客户数/购买客户数）
     */
    private Double repurchaseRate;
    
    /**
     * 平均复购次数
     */
    private Double averageRepurchaseCount;
    
    /**
     * 最高复购次数
     */
    private Integer maxRepurchaseCount;
    
    /**
     * 客户购买次数分布
     * 购买 1 次的客户数
     */
    private Long oneTimeCustomers;
    
    /**
     * 购买 2-3 次的客户数
     */
    private Long twoToThreeTimesCustomers;
    
    /**
     * 购买 4-6 次的客户数
     */
    private Long fourToSixTimesCustomers;
    
    /**
     * 购买 7-10 次的客户数
     */
    private Long sevenToTenTimesCustomers;
    
    /**
     * 购买 10 次以上的客户数
     */
    private Long moreThanTenTimesCustomers;
    
    /**
     * 复购周期（天，平均两次购买之间的间隔）
     */
    private Double averageRepurchasePeriod;
    
    /**
     * 最短复购周期（天）
     */
    private Integer minRepurchasePeriod;
    
    /**
     * 最长复购周期（天）
     */
    private Integer maxRepurchasePeriod;
    
    /**
     * 复购客户贡献收入
     */
    private BigDecimal repurchaseRevenue;
    
    /**
     * 总收入
     */
    private BigDecimal totalRevenue;
    
    /**
     * 复购客户收入占比
     */
    private Double repurchaseRevenueRate;
    
    /**
     * 复购客户平均客单价
     */
    private BigDecimal repurchaseAverageOrderValue;
    
    /**
     * 新客户平均客单价
     */
    private BigDecimal newCustomerAverageOrderValue;
    
    /**
     * 复购率趋势（JSON 格式，按周期展示复购率）
     */
    private String repurchaseRateTrend;
    
    /**
     * 高价值复购客户数（复购 5 次以上或消费金额前 20%）
     */
    private Long highValueRepurchaseCustomers;
    
    /**
     * 流失预警客户数（曾经复购但超过 90 天未购买）
     */
    private Long atRiskChurnCustomers;
    
    /**
     * 复购率环比增长率
     */
    private Double repurchaseRateGrowthRate;
    
    /**
     * 最佳复购引导商品/服务 Top 5（JSON 格式）
     */
    private String topRepurchaseItems;
}
