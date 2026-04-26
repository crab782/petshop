package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class TechnicianStatsDTO {
    private Integer technicianId;
    private String technicianName;
    private Integer totalServices;
    private BigDecimal totalRevenue;
    private BigDecimal avgRating;
    private Integer completedAppointments;
    private Integer cancelledAppointments;
    private Double completionRate;
}
