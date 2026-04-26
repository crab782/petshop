package com.petshop.dto.platform;

import lombok.Data;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

/**
 * 店铺统计 DTO
 */
@Data
public class ShopStatsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 总店铺数
     */
    private Long totalShops;

    /**
     * 已审核店铺数
     */
    private Integer approvedShops;

    /**
     * 待审核店铺数
     */
    private Integer pendingShops;

    /**
     * 已拒绝店铺数
     */
    private Integer rejectedShops;

    /**
     * 今日新增店铺
     */
    private Integer todayNewShops;

    /**
     * 本周新增店铺
     */
    private Integer weekNewShops;

    /**
     * 本月新增店铺
     */
    private Integer monthNewShops;

    /**
     * 活跃店铺数（近 7 天有订单）
     */
    private Integer activeShops;

    /**
     * 状态分布
     */
    private Map<String, Integer> statusDistribution;

    /**
     * 地区分布
     */
    private Map<String, Integer> regionDistribution;

    /**
     * 店铺增长趋势 (日期 -> 数量)
     */
    private List<ShopGrowthStats> growthStats;

    /**
     * 店铺评分统计
     */
    private ShopRatingStats ratingStats;

    @Data
    public static class ShopGrowthStats implements Serializable {
        private static final long serialVersionUID = 1L;
        private String date;
        private Integer newShops;
        private Integer approvedShops;
    }

    @Data
    public static class ShopRatingStats implements Serializable {
        private static final long serialVersionUID = 1L;
        private Double averageRating;
        private Map<Integer, Integer> ratingDistribution;
    }
}
