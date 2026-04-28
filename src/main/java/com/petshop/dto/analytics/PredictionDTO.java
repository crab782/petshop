package com.petshop.dto.analytics;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class PredictionDTO {

    private String predictionType;
    private String algorithm;
    private LocalDate startDate;
    private LocalDate endDate;
    private List<PredictionPoint> predictions;
    private ModelInfo modelInfo;
    private AccuracyMetrics accuracy;

    @Data
    public static class PredictionPoint {
        private LocalDate date;
        private BigDecimal predictedValue;
        private BigDecimal actualValue;
        private BigDecimal confidenceLower;
        private BigDecimal confidenceUpper;
        private BigDecimal error;
    }

    @Data
    public static class ModelInfo {
        private String algorithm;
        private String trainingDataRange;
        private Integer dataPoints;
        private String modelParams;
    }

    @Data
    public static class AccuracyMetrics {
        private BigDecimal mae;
        private BigDecimal mse;
        private BigDecimal rmse;
        private BigDecimal mape;
        private BigDecimal r2Score;
    }
}
