package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;

/**
 * 用户统计 DTO
 */
@Data
public class UserStatisticsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 统计日期
     */
    private java.time.LocalDate statisticsDate;

    /**
     * 统计周期：day/week/month/year
     */
    private String period;

    /**
     * 总用户数
     */
    private Integer totalUsers;

    /**
     * 新增用户数
     */
    private Integer newUsers;

    /**
     * 活跃用户数
     */
    private Integer activeUsers;

    /**
     * 沉默用户数
     */
    private Integer silentUsers;

    /**
     * 流失用户数
     */
    private Integer lostUsers;

    /**
     * 复购用户数
     */
    private Integer repurchaseUsers;

    /**
     * 新用户增长率（%）
     */
    private Double newUserGrowthRate;

    /**
     * 活跃率（%）
     */
    private Double activeRate;

    /**
     * 复购率（%）
     */
    private Double repurchaseRate;

    /**
     * 流失率（%）
     */
    private Double lostRate;

    /**
     * 用户平均消费金额
     */
    private Double averageUserSpend;

    /**
     * 用户最高消费金额
     */
    private Double maxUserSpend;

    /**
     * 新增会员数
     */
    private Integer newMembers;

    /**
     * 总会员数
     */
    private Integer totalMembers;

    /**
     * 会员转化率（%）
     */
    private Double memberConversionRate;

    /**
     * 创建时间
     */
    private java.time.LocalDateTime createdAt;
}
