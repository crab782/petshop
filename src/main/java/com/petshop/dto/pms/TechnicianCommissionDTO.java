package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class TechnicianCommissionDTO {
    private Integer id;
    private Integer technicianId;
    private String technicianName;
    private String settlementPeriod;
    private LocalDate settlementDate;
    private Integer totalServices;
    private BigDecimal totalRevenue;
    private BigDecimal baseCommission;
    private BigDecimal bonusCommission;
    private BigDecimal deduction;
    private BigDecimal actualCommission;
    private String paymentStatus;
    private LocalDate paymentDate;
    private String notes;
    private LocalDateTime createdAt;
}
