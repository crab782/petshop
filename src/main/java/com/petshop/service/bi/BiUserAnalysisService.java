package com.petshop.service.bi;

import java.util.Map;

public interface BiUserAnalysisService {
    
    Map<String, Object> getUserBehaviorAnalysis(String startDate, String endDate, String dimension);
    
    Map<String, Object> getUserPathAnalysis(Long userId);
    
    Map<String, Object> getUserRetentionAnalysis(String startDate, String endDate);
    
    Map<String, Object> getUserConversionFunnel(String startDate, String endDate);
    
    Map<String, Object> getUserProfile(Long userId);
}
