package com.petshop.dto.bi;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Map;

@Data
public class UserDemandPredictionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String category;
    private Integer months;
    private BigDecimal predictedDemand;
    private BigDecimal growthRate;
    private String demandLevel;
    private Map<String, Object> categoryBreakdown;
    private Map<String, Object> regionalDistribution;
    private String suggestion;
}
