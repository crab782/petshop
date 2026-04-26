package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;

/**
 * PMS 首页统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PmsDashboardStatsDTO {
    private ServiceItemStats serviceItemStats;
    private AppointmentStats appointmentStats;
    private MerchantStats merchantStats;
    private QualityStats qualityStats;
    private RevenueStats revenueStats;
    private TrainingStats trainingStats;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ServiceItemStats {
        private Integer totalServiceItems;
        private Integer activeServiceItems;
        private Integer pendingAuditItems;
        private Integer newItemsThisMonth;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AppointmentStats {
        private Integer totalAppointments;
        private Integer todayAppointments;
        private Integer pendingAppointments;
        private Integer exceptionAppointments;
        private Double completionRate;
        private Double satisfactionRate;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MerchantStats {
        private Integer totalMerchants;
        private Integer activeMerchants;
        private Integer pendingAuditMerchants;
        private Integer newMerchantsThisMonth;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class QualityStats {
        private Integer totalQualityChecks;
        private Integer passedChecks;
        private Integer failedChecks;
        private Double passRate;
        private Integer violationRecords;
        private Integer pendingSuggestions;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RevenueStats {
        private BigDecimal totalRevenue;
        private BigDecimal todayRevenue;
        private BigDecimal monthRevenue;
        private BigDecimal avgOrderValue;
        private Double revenueGrowthRate;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TrainingStats {
        private Integer totalTrainings;
        private Integer ongoingTrainings;
        private Integer completedTrainings;
        private Integer totalParticipants;
        private Double avgScore;
        private Double passRate;
    }
}
