package com.petshop.service.bi;

import java.util.List;
import java.util.Map;

public interface BiMultiDimensionAnalysisService {
    
    Map<String, Object> analyzeByTimeDimension(String dimension, String startDate, String endDate, List<String> metrics);
    
    Map<String, Object> analyzeByRegionDimension(String regionLevel, List<String> metrics);
    
    Map<String, Object> analyzeByCategoryDimension(String categoryType, List<String> metrics);
    
    Map<String, Object> analyzeByUserDimension(String userType, List<String> metrics);
    
    Map<String, Object> customDimensionAnalysis(List<String> dimensions, List<String> metrics, Map<String, Object> filters);
    
    Map<String, Object> drillDown(String dimension, String value, List<String> metrics);
}
