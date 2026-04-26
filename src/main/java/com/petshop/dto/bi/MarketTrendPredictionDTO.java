package com.petshop.dto.bi;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Map;

@Data
public class MarketTrendPredictionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String industry;
    private String trendDirection;
    private BigDecimal trendStrength;
    private BigDecimal marketGrowthRate;
    private Map<String, Object> influencingFactors;
    private Map<String, Object> competitiveAnalysis;
    private String riskAssessment;
    private String recommendation;
}
