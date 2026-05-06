package com.petshop.service.impl.bi;

import com.petshop.service.bi.impl.BiDashboardServiceImpl;


import com.petshop.service.bi.BiDashboardService;


import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class BiDashboardServiceImpl implements BiDashboardService {

    @Override
    public Map<String, Object> getOverviewData() {
        return Map.of();
    }

    @Override
    public Map<String, Object> getTrendData(String startDate, String endDate, String metricType) {
        return Map.of();
    }

    @Override
    public Map<String, Object> getRankingData(String rankingType, Integer limit) {
        return Map.of();
    }

    @Override
    public Map<String, Object> getAlertData(Integer limit) {
        return Map.of();
    }

    @Override
    public Map<String, Object> getRealtimeData() {
        return Map.of();
    }
}
