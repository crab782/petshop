package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.util.List;

/**
 * 项目指标 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMetricsDTO {
    private Integer projectId;
    private String projectNo;
    private String projectName;
    private Integer totalTasks;
    private Integer completedTasks;
    private Integer inProgressTasks;
    private Integer pendingTasks;
    private Integer delayedTasks;
    private Double taskCompletionRate;
    private Double onTimeRate;
    private BigDecimal budget;
    private BigDecimal actualCost;
    private BigDecimal costVariance;
    private Double budgetUsageRate;
    private Integer totalHours;
    private Integer actualHours;
    private Double hoursVariance;
    private Integer teamSize;
    private Integer riskCount;
    private Integer highRiskCount;
    private Integer issueCount;
    private Integer changeRequestCount;
    private List<PhaseMetrics> phaseMetrics;
    private List<MemberMetrics> memberMetrics;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PhaseMetrics {
        private String phaseName;
        private Integer taskCount;
        private Integer completedCount;
        private Double completionRate;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MemberMetrics {
        private Integer memberId;
        private String memberName;
        private Integer assignedTasks;
        private Integer completedTasks;
        private Integer hours;
        private Double efficiency;
    }
}
