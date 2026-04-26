package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class TrendAnalysisDTO {
    private List<TrendDataDTO> appointmentTrends;
    private List<TrendDataDTO> revenueTrends;
    private Map<String, ComparisonDTO> periodComparison;
    private String trendPrediction;
    
    @Data
    public static class TrendDataDTO {
        private String period;
        private Integer appointmentCount;
        private BigDecimal revenue;
        private Double growthRate;
    }
    
    @Data
    public static class ComparisonDTO {
        private Double appointmentGrowth;
        private Double revenueGrowth;
        private String trend;
    }
}
