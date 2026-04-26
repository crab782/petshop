package com.petshop.service.bi;

import java.util.Map;

public interface BiProductAnalysisService {
    
    Map<String, Object> getSalesTrendAnalysis(Long productId, String startDate, String endDate, String period);
    
    Map<String, Object> getInventoryTurnoverAnalysis(String startDate, String endDate);
    
    Map<String, Object> getProfitAnalysis(Long productId, String startDate, String endDate);
    
    Map<String, Object> getAbcClassification(String category);
    
    Map<String, Object> getHotSellingProducts(Integer limit);
    
    Map<String, Object> getSlowMovingProducts(Integer limit);
}
