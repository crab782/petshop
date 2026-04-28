package com.petshop.service.analytics;

import com.petshop.dto.analytics.PredictionDTO;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface AnalyticsPredictionService {

    PredictionDTO predictRevenue(LocalDate startDate, LocalDate endDate, String algorithm);

    PredictionDTO predictOrders(LocalDate startDate, LocalDate endDate, String algorithm);

    PredictionDTO predictUserGrowth(LocalDate startDate, LocalDate endDate, String algorithm);

    PredictionDTO predictInventory(LocalDate startDate, LocalDate endDate, Long productId, String algorithm);

    List<String> getAvailableAlgorithms();

    PredictionDTO getPredictionHistory(String predictionType, LocalDate startDate, LocalDate endDate);

    void trainModel(String predictionType, String algorithm, LocalDate trainingStartDate, LocalDate trainingEndDate);

    BigDecimal calculateAccuracy(String predictionType, String algorithm, LocalDate testStartDate, LocalDate testEndDate);
}
