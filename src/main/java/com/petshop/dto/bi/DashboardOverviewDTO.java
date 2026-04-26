package com.petshop.dto.bi;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class DashboardOverviewDTO {
    private Integer totalUsers;
    private Integer totalMerchants;
    private Integer totalOrders;
    private BigDecimal totalRevenue;
    private Integer todayOrders;
    private Integer pendingAppointments;
    private BigDecimal todayRevenue;
    private Double averageRating;
    private Integer growthRate;
    private Integer monthOverMonthGrowth;
}
