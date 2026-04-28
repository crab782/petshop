package com.petshop.dto.analytics;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
public class DashboardStatsDTO {

    private LocalDate statDate;
    private Integer totalOrders;
    private Integer completedOrders;
    private BigDecimal totalRevenue;
    private BigDecimal actualRevenue;
    private Integer totalUsers;
    private Integer newUsers;
    private Integer activeUsers;
    private BigDecimal conversionRate;
    private BigDecimal avgOrderValue;
    private Integer serviceBookings;
    private BigDecimal serviceSatisfaction;
    private List<TrendDataPoint> orderTrend;
    private List<TrendDataPoint> revenueTrend;
    private List<TopItem> topShops;
    private List<TopItem> topServices;
    private List<TopItem> topProducts;
    private RealtimeMetrics realtimeMetrics;

    @Data
    public static class TrendDataPoint {
        private String date;
        private BigDecimal value;
        private Integer count;
    }

    @Data
    public static class TopItem {
        private Long id;
        private String name;
        private BigDecimal value;
        private Integer count;
    }

    @Data
    public static class RealtimeMetrics {
        private Integer onlineUsers;
        private Integer pendingOrders;
        private BigDecimal todayRevenue;
        private Integer todayOrders;
        private Integer activeServices;
    }
}
