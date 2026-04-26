package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

/**
 * 客户统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerStatsDTO {
    
    /**
     * 总客户数
     */
    private Long totalCustomers;
    
    /**
     * 新增客户数（今日）
     */
    private Long newCustomersToday;
    
    /**
     * 新增客户数（本周）
     */
    private Long newCustomersThisWeek;
    
    /**
     * 新增客户数（本月）
     */
    private Long newCustomersThisMonth;
    
    /**
     * 活跃客户数（最近 30 天有消费）
     */
    private Long activeCustomers;
    
    /**
     * 流失客户数（超过 90 天无消费）
     */
    private Long lostCustomers;
    
    /**
     * 客户转化率
     */
    private Double conversionRate;
    
    /**
     * 客户留存率
     */
    private Double retentionRate;
    
    /**
     * 平均客户价值
     */
    private Double averageCustomerValue;
    
    /**
     * 客户生命周期价值
     */
    private Double customerLifetimeValue;
    
    /**
     * 客户满意度（平均分）
     */
    private Double satisfactionScore;
    
    /**
     * 客户投诉率
     */
    private Double complaintRate;
}
