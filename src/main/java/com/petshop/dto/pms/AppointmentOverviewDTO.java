package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;

/**
 * 预约概览 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppointmentOverviewDTO {
    private Integer totalAppointments;
    private Integer pendingCount;
    private Integer confirmedCount;
    private Integer inProgressCount;
    private Integer completedCount;
    private Integer cancelledCount;
    private Integer exceptionCount;
    private BigDecimal totalRevenue;
    private BigDecimal avgRating;
    private Double completionRate;
    private Double cancellationRate;
    private Double satisfactionRate;
    private Integer todayAppointments;
    private Integer weekAppointments;
    private Integer monthAppointments;
}
