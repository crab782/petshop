package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiDashboardService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiDashboardServiceImpl implements BiDashboardService {

    @Override
    public Map<String, Object> getOverviewData() {
        log.info("获取概览数据");
        Map<String, Object> result = new HashMap<>();
        result.put("totalUsers", 0);
        result.put("totalMerchants", 0);
        result.put("totalOrders", 0);
        result.put("totalRevenue", 0);
        return result;
    }

    @Override
    public Map<String, Object> getTrendData(String startDate, String endDate, String metricType) {
        log.info("获取趋势数据：startDate={}, endDate={}, metricType={}", startDate, endDate, metricType);
        return new HashMap<>();
    }

    @Override
    public Map<String, Object> getRankingData(String rankingType, Integer limit) {
        log.info("获取排行数据：rankingType={}, limit={}", rankingType, limit);
        return new HashMap<>();
    }

    @Override
    public Map<String, Object> getAlertData(Integer limit) {
        log.info("获取告警数据：limit={}", limit);
        return new HashMap<>();
    }

    @Override
    public Map<String, Object> getRealtimeData() {
        log.info("获取实时数据");
        return new HashMap<>();
    }
}
