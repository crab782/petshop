package com.petshop.service.bi;

import java.util.Map;

public interface BiDashboardService {
    
    Map<String, Object> getOverviewData();
    
    Map<String, Object> getTrendData(String startDate, String endDate, String metricType);
    
    Map<String, Object> getRankingData(String rankingType, Integer limit);
    
    Map<String, Object> getAlertData(Integer limit);
    
    Map<String, Object> getRealtimeData();
}
