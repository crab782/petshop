package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class CommissionStatsDTO {
    private Integer distributorId;
    private String distributorName;
    private BigDecimal totalSales;
    private BigDecimal totalOrderAmount;
    private Integer totalOrders;
    private BigDecimal totalCommission;
    private BigDecimal pendingCommission;
    private BigDecimal confirmedCommission;
    private BigDecimal withdrawnCommission;
}
