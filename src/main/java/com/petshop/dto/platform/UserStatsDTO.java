package com.petshop.dto.platform;

import lombok.Data;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

/**
 * 用户统计 DTO
 */
@Data
public class UserStatsDTO implements Serializable {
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
     * 本周新增用户
     */
    private Integer weekNewUsers;

    /**
     * 本月新增用户
     */
    private Integer monthNewUsers;

    /**
     * 活跃用户数（近 7 天）
     */
    private Integer activeUsers;

    /**
     * 活跃用户数（近 30 天）
     */
    private Integer monthlyActiveUsers;

    /**
     * 用户留存率（%）
     */
    private Double retentionRate;

    /**
     * 日留存率（%）
     */
    private Double dailyRetentionRate;

    /**
     * 周留存率（%）
     */
    private Double weeklyRetentionRate;

    /**
     * 月留存率（%）
     */
    private Double monthlyRetentionRate;

    /**
     * 新增用户趋势 (日期 -> 数量)
     */
    private Map<String, Integer> newUserTrend;

    /**
     * 活跃用户趋势 (日期 -> 数量)
     */
    private Map<String, Integer> activeUserTrend;

    /**
     * 用户增长统计
     */
    private List<UserGrowthStats> growthStats;

    @Data
    public static class UserGrowthStats implements Serializable {
        private static final long serialVersionUID = 1L;
        private String date;
        private Integer newUsers;
        private Integer activeUsers;
        private Double retentionRate;
    }
}
