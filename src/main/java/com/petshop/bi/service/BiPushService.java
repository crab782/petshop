package com.petshop.bi.service;

import com.petshop.bi.entity.BiAlert;

import java.util.List;
import java.util.Map;

public interface BiPushService {
    
    void pushMetrics(Map<String, Object> metrics);
    
    void pushAlert(BiAlert alert);
    
    void pushRegionData(Map<String, Object> data);
    
    void pushRanking(List<Map<String, Object>> ranking);
}
