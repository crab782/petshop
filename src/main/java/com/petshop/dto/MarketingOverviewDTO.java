package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class MarketingOverviewDTO {
    private Integer totalChannels;
    private Integer activeChannels;
    private BigDecimal totalBudget;
    private BigDecimal totalActualCost;
    private Integer totalClicks;
    private Integer totalConversions;
    private BigDecimal averageConversionRate;
    private BigDecimal totalRevenue;
    private BigDecimal totalROI;
    private LocalDateTime lastUpdated;
}
