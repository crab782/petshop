package com.petshop.service.bi.impl;

import com.petshop.mapper.bi.BiShopAnalysisMapper;
import com.petshop.service.bi.BiShopAnalysisService;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BiShopAnalysisServiceImpl implements BiShopAnalysisService {
    
    private final BiShopAnalysisMapper biShopAnalysisMapper;
    
    public BiShopAnalysisServiceImpl(BiShopAnalysisMapper biShopAnalysisMapper) {
        this.biShopAnalysisMapper = biShopAnalysisMapper;
    }
    
    @Override
    @Cacheable(value = "bi:shop:activity", key = "#startDate + '-' + #endDate", unless = "#result == null")
    public Map<String, Object> getShopActivityAnalysis(String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> activityData = biShopAnalysisMapper.getShopActivityAnalysis(startDate, endDate);
        
        result.put("activityData", activityData);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("totalShops", activityData != null ? activityData.get("totalShops") : 0);
        result.put("activeShops", activityData != null ? activityData.get("activeShops") : 0);
        result.put("newShops", activityData != null ? activityData.get("newShops") : 0);
        result.put("activityTrend", activityData != null ? activityData.get("activityTrend") : null);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:shop:ranking", key = "#startDate + '-' + #endDate + '-' + #limit", unless = "#result == null")
    public Map<String, Object> getSalesRanking(String startDate, String endDate, Integer limit) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> ranking = biShopAnalysisMapper.getSalesRanking(startDate, endDate, limit);
        
        result.put("ranking", ranking);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("limit", limit != null ? limit : 10);
        result.put("totalShops", ranking != null ? ranking.size() : 0);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:shop:quality", key = "#merchantId", unless = "#result == null")
    public Map<String, Object> getServiceQualityAnalysis(Long merchantId) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> qualityData = biShopAnalysisMapper.getServiceQualityAnalysis(merchantId);
        
        result.put("merchantId", merchantId);
        result.put("qualityData", qualityData);
        result.put("averageRating", qualityData != null ? qualityData.get("averageRating") : 0);
        result.put("totalReviews", qualityData != null ? qualityData.get("totalReviews") : 0);
        result.put("ratingDistribution", qualityData != null ? qualityData.get("ratingDistribution") : null);
        result.put("qualityTrend", qualityData != null ? qualityData.get("qualityTrend") : null);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:shop:health", key = "#merchantId", unless = "#result == null")
    public Map<String, Object> getShopHealthScore(Long merchantId) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> healthData = biShopAnalysisMapper.getShopHealthScore(merchantId);
        
        result.put("merchantId", merchantId);
        result.put("healthData", healthData);
        result.put("overallScore", healthData != null ? healthData.get("overallScore") : 0);
        result.put("dimensionScores", healthData != null ? healthData.get("dimensionScores") : null);
        result.put("healthLevel", healthData != null ? healthData.get("healthLevel") : "unknown");
        result.put("suggestions", healthData != null ? healthData.get("suggestions") : null);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:shop:compare", key = "#merchantIds.toString() + '-' + #metric", unless = "#result == null")
    public Map<String, Object> compareShops(List<Long> merchantIds, String metric) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> comparison = biShopAnalysisMapper.compareShops(merchantIds, metric);
        
        result.put("comparison", comparison);
        result.put("metric", metric);
        result.put("shopCount", merchantIds != null ? merchantIds.size() : 0);
        result.put("averageValue", comparison != null ? comparison.get(0).get("averageValue") : null);
        result.put("topPerformer", comparison != null && !comparison.isEmpty() ? comparison.get(0) : null);
        
        return result;
    }
}
