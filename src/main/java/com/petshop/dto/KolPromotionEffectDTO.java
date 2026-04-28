package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class KolPromotionEffectDTO {
    private Long collaborationId;
    private String kolName;
    private Integer totalClicks;
    private Integer totalViews;
    private Integer totalConversions;
    private BigDecimal totalSales;
    private BigDecimal totalCommission;
    private BigDecimal conversionRate;
    private BigDecimal clickRate;
}
