package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class PredictionResult {

    private Long id;

    private String predictionType;

    private Long merchantId;

    private Long productId;

    private String productName;

    private String resourceType;

    private String resourceName;

    private String petBreed;

    private String region;

    private Integer predictedValue;

    private BigDecimal confidenceLevel;

    private BigDecimal accuracy;

    private String trend;

    private String recommendation;

    private Integer priority;

    private LocalDateTime predictionDate;

    private LocalDateTime validUntil;

    private List<TrendDataPoint> trendData;

    private List<FactorImpact> factorImpacts;

    @Data
    public static class TrendDataPoint {
        private LocalDateTime time;
        private BigDecimal value;
        private BigDecimal predictedValue;
    }

    @Data
    public static class FactorImpact {
        private String factor;
        private BigDecimal impact;
        private String description;
    }
}
