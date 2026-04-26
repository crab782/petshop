package com.petshop.service.bi.impl;

import com.petshop.mapper.bi.BiUserAnalysisMapper;
import com.petshop.service.bi.BiUserAnalysisService;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BiUserAnalysisServiceImpl implements BiUserAnalysisService {
    
    private final BiUserAnalysisMapper biUserAnalysisMapper;
    
    public BiUserAnalysisServiceImpl(BiUserAnalysisMapper biUserAnalysisMapper) {
        this.biUserAnalysisMapper = biUserAnalysisMapper;
    }
    
    @Override
    @Cacheable(value = "bi:user:behavior", key = "#startDate + '-' + #endDate + '-' + #dimension", unless = "#result == null")
    public Map<String, Object> getUserBehaviorAnalysis(String startDate, String endDate, String dimension) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> behaviorData = biUserAnalysisMapper.getUserBehaviorAnalysis(startDate, endDate, dimension);
        List<Map<String, Object>> loginStats = biUserAnalysisMapper.getUserLoginStats(startDate, endDate);
        List<Map<String, Object>> activityStats = biUserAnalysisMapper.getUserActivityStats(startDate, endDate);
        
        result.put("behaviorData", behaviorData);
        result.put("loginStats", loginStats);
        result.put("activityStats", activityStats);
        result.put("dimension", dimension);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:user:path", key = "#userId", unless = "#result == null")
    public Map<String, Object> getUserPathAnalysis(Long userId) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> pathData = biUserAnalysisMapper.getUserPathAnalysis(userId);
        
        result.put("userId", userId);
        result.put("pathData", pathData);
        result.put("visitSequence", pathData != null ? pathData.get("visitSequence") : null);
        result.put("commonPaths", pathData != null ? pathData.get("commonPaths") : null);
        result.put("conversionPath", pathData != null ? pathData.get("conversionPath") : null);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:user:retention", key = "#startDate + '-' + #endDate", unless = "#result == null")
    public Map<String, Object> getUserRetentionAnalysis(String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> retentionData = biUserAnalysisMapper.getUserRetentionAnalysis(startDate, endDate);
        
        result.put("retentionData", retentionData);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("dailyRetention", retentionData != null ? retentionData.get("dailyRetention") : null);
        result.put("weeklyRetention", retentionData != null ? retentionData.get("weeklyRetention") : null);
        result.put("monthlyRetention", retentionData != null ? retentionData.get("monthlyRetention") : null);
        result.put("retentionRate", retentionData != null ? retentionData.get("retentionRate") : null);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:user:funnel", key = "#startDate + '-' + #endDate", unless = "#result == null")
    public Map<String, Object> getUserConversionFunnel(String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> funnelData = biUserAnalysisMapper.getUserConversionFunnel(startDate, endDate);
        
        result.put("funnelData", funnelData);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("stages", funnelData != null ? funnelData.get("stages") : null);
        result.put("conversionRates", funnelData != null ? funnelData.get("conversionRates") : null);
        result.put("dropoffRates", funnelData != null ? funnelData.get("dropoffRates") : null);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:user:profile", key = "#userId", unless = "#result == null")
    public Map<String, Object> getUserProfile(Long userId) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> profileData = biUserAnalysisMapper.getUserProfile(userId);
        
        result.put("userId", userId);
        result.put("profileData", profileData);
        result.put("basicInfo", profileData != null ? profileData.get("basicInfo") : null);
        result.put("behaviorTags", profileData != null ? profileData.get("behaviorTags") : null);
        result.put("preferenceAnalysis", profileData != null ? profileData.get("preferenceAnalysis") : null);
        result.put("valueScore", profileData != null ? profileData.get("valueScore") : null);
        
        return result;
    }
}
