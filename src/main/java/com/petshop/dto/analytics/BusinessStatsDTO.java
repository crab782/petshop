package com.petshop.dto.analytics;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class BusinessStatsDTO {

    private LocalDate startDate;
    private LocalDate endDate;
    private String metricType;
    private Long shopId;
    private Summary summary;
    private List<DailyStats> dailyStats;
    private List<CategoryStats> categoryStats;
    private List<ShopStats> shopStats;

    @Data
    public static class Summary {
        private Integer totalOrders;
        private Integer completedOrders;
        private Integer cancelledOrders;
        private BigDecimal totalRevenue;
        private BigDecimal actualRevenue;
        private BigDecimal refundAmount;
        private Integer totalUsers;
        private Integer newUsers;
        private Integer activeUsers;
        private BigDecimal conversionRate;
        private BigDecimal avgOrderValue;
        private BigDecimal repurchaseRate;
    }

    @Data
    public static class DailyStats {
        private LocalDate date;
        private Integer orders;
        private BigDecimal revenue;
        private Integer users;
        private BigDecimal conversionRate;
    }

    @Data
    public static class CategoryStats {
        private Long categoryId;
        private String categoryName;
        private Integer orderCount;
        private BigDecimal revenue;
        private BigDecimal percentage;
    }

    @Data
    public static class ShopStats {
        private Long shopId;
        private String shopName;
        private Integer orderCount;
        private BigDecimal revenue;
        private BigDecimal avgRating;
    }
}
