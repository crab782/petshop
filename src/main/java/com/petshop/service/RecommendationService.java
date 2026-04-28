package com.petshop.service;

import com.petshop.dto.RecommendationRequest;
import com.petshop.dto.RecommendationResult;

import java.util.List;
import java.util.Map;

public interface RecommendationService {

    List<RecommendationResult> recommendPrescriptionFood(Long petId);

    List<RecommendationResult> recommendPrescriptionFood(RecommendationRequest request);

    List<RecommendationResult> recommendByCollaborativeFiltering(Long userId);

    List<RecommendationResult> recommendByCollaborativeFiltering(RecommendationRequest request);

    List<RecommendationResult> recommendByContent(Long petId);

    List<RecommendationResult> recommendByContent(RecommendationRequest request);

    List<RecommendationResult> getHybridRecommendations(RecommendationRequest request);

    boolean trackRecommendationEffect(Long logId, boolean clicked, boolean purchased);

    boolean trackRecommendationEffect(Long logId, boolean clicked, boolean purchased, Long orderId);

    Map<String, Object> getRecommendationStatistics(Long userId);

    Map<String, Object> getAlgorithmPerformanceStats(String algorithmType);
}
