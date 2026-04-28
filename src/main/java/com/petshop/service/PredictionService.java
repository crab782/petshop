package com.petshop.service;

import com.petshop.dto.PredictionResult;
import com.petshop.dto.ReplenishmentSuggestion;
import com.petshop.entity.InventoryPrediction;
import com.petshop.entity.MedicalResourceSchedule;
import com.petshop.entity.SupplyDemandMatch;

import java.util.List;

public interface PredictionService {

    PredictionResult predictInventoryReplenishment(Long merchantId, Long productId);

    PredictionResult predictMedicalResourceDemand(Long merchantId, String resourceType);

    PredictionResult analyzeSupplyDemandMatch(String petBreed, String region);

    List<ReplenishmentSuggestion> getReplenishmentSuggestions(Long merchantId);

    List<InventoryPrediction> getInventoryPredictions(Long merchantId, Integer days);

    List<MedicalResourceSchedule> getMedicalResourceSchedules(Long merchantId, String resourceType);

    List<SupplyDemandMatch> getSupplyDemandMatches(String region, String petBreed);

    void refreshPredictions(Long merchantId);

    PredictionResult getPredictionById(Long id, String predictionType);

    void updatePredictionAccuracy(Long id, String predictionType, Integer actualValue);
}
