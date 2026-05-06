package com.petshop.service.impl.bi;

import com.petshop.service.bi.impl.BiRealtimeServiceImpl;


import com.petshop.dto.bi.RealtimeMetricsDTO;
import com.petshop.service.bi.BiRealtimeService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class BiRealtimeServiceImpl implements BiRealtimeService {

    @Override
    public RealtimeMetricsDTO getAllMetrics() {
        return null;
    }

    @Override
    public Map<String, Object> getRealtimeGmv(String startDate, String endDate) {
        return Map.of();
    }

    @Override
    public List<Map<String, Object>> getRealtimeOrders(String startDate, String endDate) {
        return List.of();
    }

    @Override
    public Map<String, Object> getActiveMerchants(String date) {
        return Map.of();
    }

    @Override
    public Map<String, Object> getUserRetention(String startDate, String endDate) {
        return Map.of();
    }

    @Override
    public void refreshCache() {
        // TODO: implement
    }
}
