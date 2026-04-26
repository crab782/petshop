package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.util.List;

/**
 * 预约统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppointmentStatsDTO {
    private Integer totalAppointments;
    private Integer completedAppointments;
    private Integer cancelledAppointments;
    private BigDecimal totalRevenue;
    private BigDecimal avgOrderValue;
    private Double completionRate;
    private Double cancellationRate;
    private Integer totalUsers;
    private Integer newUsers;
    private Double repurchaseRate;
    private BigDecimal avgRating;
    private Integer totalReviews;
    private List<TrendData> trendData;
    private List<ServiceStats> serviceStats;
    private List<MerchantStats> merchantStats;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TrendData {
        private String date;
        private Integer appointments;
        private Integer completed;
        private Integer cancelled;
        private BigDecimal revenue;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ServiceStats {
        private Integer serviceId;
        private String serviceName;
        private Integer count;
        private BigDecimal revenue;
        private Double percentage;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MerchantStats {
        private Integer merchantId;
        private String merchantName;
        private Integer count;
        private BigDecimal revenue;
        private Double percentage;
    }
}
