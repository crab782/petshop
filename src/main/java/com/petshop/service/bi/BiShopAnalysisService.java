package com.petshop.service.bi;

import java.util.List;
import java.util.Map;

public interface BiShopAnalysisService {
    
    Map<String, Object> getShopActivityAnalysis(String startDate, String endDate);
    
    Map<String, Object> getSalesRanking(String startDate, String endDate, Integer limit);
    
    Map<String, Object> getServiceQualityAnalysis(Long merchantId);
    
    Map<String, Object> getShopHealthScore(Long merchantId);
    
    Map<String, Object> compareShops(List<Long> merchantIds, String metric);
}
