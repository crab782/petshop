package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiRealtimeService;

import com.petshop.dto.bi.RealtimeMetricsDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiRealtimeServiceImpl implements BiRealtimeService {

    @Override
    public RealtimeMetricsDTO getAllMetrics() {
        log.info("获取所有实时指标");
        return new RealtimeMetricsDTO();
    }

    @Override
    public Map<String, Object> getRealtimeGmv(String startDate, String endDate) {
        log.info("获取实时 GMV: startDate={}, endDate={}", startDate, endDate);
        return new HashMap<>();
    }

    @Override
    public List<Map<String, Object>> getRealtimeOrders(String startDate, String endDate) {
        log.info("获取实时订单数据：startDate={}, endDate={}", startDate, endDate);
        return List.of();
    }

    @Override
    public Map<String, Object> getActiveMerchants(String date) {
        log.info("获取活跃商家数：date={}", date);
        return new HashMap<>();
    }

    @Override
    public Map<String, Object> getUserRetention(String startDate, String endDate) {
        log.info("获取用户留存率：startDate={}, endDate={}", startDate, endDate);
        return new HashMap<>();
    }

    @Override
    public void refreshCache() {
        log.info("刷新缓存数据");
    }
}
