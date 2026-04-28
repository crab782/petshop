package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ReplenishmentSuggestion {

    private Long id;

    private Long merchantId;

    private Long productId;

    private String productName;

    private String productSku;

    private Integer currentStock;

    private Integer safetyStock;

    private Integer predictedDemand;

    private Integer replenishmentQuantity;

    private Integer priority;

    private BigDecimal urgencyScore;

    private Integer daysUntilStockout;

    private BigDecimal avgDailySales;

    private String salesTrend;

    private BigDecimal estimatedCost;

    private BigDecimal potentialRevenue;

    private String recommendation;

    private LocalDateTime predictionDate;

    private LocalDateTime validUntil;

    private String supplierName;

    private Integer leadTime;

    private BigDecimal confidenceLevel;
}
