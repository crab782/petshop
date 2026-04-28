package com.petshop.dto.analytics;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
public class UserAnalysisDTO {

    private LocalDate startDate;
    private LocalDate endDate;
    private UserSummary summary;
    private List<DailyUserStats> dailyStats;
    private List<RegionStats> regionStats;
    private List<DeviceStats> deviceStats;
    private List<ChannelStats> channelStats;
    private List<HourlyActivity> hourlyActivity;
    private FunnelAnalysis funnel;

    @Data
    public static class UserSummary {
        private Long totalUsers;
        private Long newUsers;
        private Long activeUsers;
        private Long returningUsers;
        private BigDecimal avgSessionDuration;
        private BigDecimal bounceRate;
        private BigDecimal retentionRate;
    }

    @Data
    public static class DailyUserStats {
        private LocalDate date;
        private Integer pageViews;
        private Integer uniqueVisitors;
        private Integer sessions;
        private Integer newUsers;
        private Integer activeUsers;
    }

    @Data
    public static class RegionStats {
        private String region;
        private Integer userCount;
        private BigDecimal percentage;
    }

    @Data
    public static class DeviceStats {
        private String deviceType;
        private Integer userCount;
        private BigDecimal percentage;
    }

    @Data
    public static class ChannelStats {
        private String channel;
        private Integer userCount;
        private BigDecimal conversionRate;
    }

    @Data
    public static class HourlyActivity {
        private Integer hour;
        private Integer dayOfWeek;
        private Integer activeCount;
    }

    @Data
    public static class FunnelAnalysis {
        private String funnelName;
        private List<FunnelStep> steps;
    }

    @Data
    public static class FunnelStep {
        private String stepName;
        private Integer stepOrder;
        private Long userCount;
        private BigDecimal conversionRate;
        private BigDecimal dropOffRate;
    }
}
