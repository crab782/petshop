package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class PmsAnalysisOverviewDTO {
    private Integer totalServices;
    private Integer totalAppointments;
    private Integer pendingAppointments;
    private Integer completedAppointments;
    private BigDecimal totalRevenue;
    private BigDecimal todayRevenue;
    private Double averageRating;
    private Integer totalReviews;
    private Integer activeTechnicians;
    private Double appointmentCompletionRate;
}
