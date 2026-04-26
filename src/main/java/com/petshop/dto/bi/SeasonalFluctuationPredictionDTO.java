package com.petshop.dto.bi;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class SeasonalFluctuationPredictionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String productType;
    private Map<String, BigDecimal> monthlyIndices;
    private String peakSeason;
    private String offSeason;
    private BigDecimal averageFluctuation;
    private List<Map<String, Object>> seasonalPatterns;
    private String inventorySuggestion;
    private String marketingSuggestion;
}
