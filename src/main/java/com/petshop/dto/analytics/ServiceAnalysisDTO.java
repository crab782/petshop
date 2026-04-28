package com.petshop.dto.analytics;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
public class ServiceAnalysisDTO {

    private LocalDate startDate;
    private LocalDate endDate;
    private Long shopId;
    private Long categoryId;
    private ServiceSummary summary;
    private List<DailyServiceStats> dailyStats;
    private List<ServiceRanking> topServices;
    private List<CategoryServiceStats> categoryStats;
    private List<TimeSlotStats> timeSlotStats;
    private List<TechnicianStats> technicianStats;

    @Data
    public static class ServiceSummary {
        private Integer totalBookings;
        private Integer completedBookings;
        private Integer cancelledBookings;
        private Integer noShowBookings;
        private BigDecimal totalRevenue;
        private BigDecimal avgRating;
        private BigDecimal customerSatisfaction;
        private BigDecimal onTimeRate;
        private Integer avgDuration;
    }

    @Data
    public static class DailyServiceStats {
        private LocalDate date;
        private Integer bookings;
        private Integer completed;
        private BigDecimal revenue;
        private BigDecimal avgRating;
    }

    @Data
    public static class ServiceRanking {
        private Long serviceId;
        private String serviceName;
        private Integer bookingCount;
        private BigDecimal revenue;
        private BigDecimal avgRating;
        private BigDecimal satisfaction;
    }

    @Data
    public static class CategoryServiceStats {
        private Long categoryId;
        private String categoryName;
        private Integer serviceCount;
        private Integer bookingCount;
        private BigDecimal revenue;
    }

    @Data
    public static class TimeSlotStats {
        private String timeSlot;
        private Integer bookingCount;
        private BigDecimal avgWaitTime;
    }

    @Data
    public static class TechnicianStats {
        private Long technicianId;
        private String technicianName;
        private Integer serviceCount;
        private BigDecimal revenue;
        private BigDecimal avgRating;
        private BigDecimal commission;
    }
}
