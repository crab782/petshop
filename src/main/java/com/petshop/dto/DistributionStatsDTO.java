package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class DistributionStatsDTO {
    private Integer merchantId;
    private String merchantName;
    private Integer totalOrders;
    private BigDecimal totalOrderAmount;
    private BigDecimal totalDistributed;
    private BigDecimal platformTotal;
    private BigDecimal merchantTotal;
    private BigDecimal distributorTotal;
    private Integer successCount;
    private Integer failedCount;
    private Integer pendingCount;
    private BigDecimal successRate;
}
