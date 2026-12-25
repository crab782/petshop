package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiRegionService;

import com.petshop.dto.bi.RegionAnomalyDTO;
import com.petshop.dto.bi.RegionDrillDownDTO;
import com.petshop.dto.bi.RegionHeatmapDTO;
import com.petshop.dto.bi.RegionStatsDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiRegionServiceImpl implements BiRegionService {

    @Override
    public List<RegionStatsDTO> getRegionStats(String startDate, String endDate, String regionLevel) {
        log.info("获取区域统计数据：startDate={}, endDate={}, regionLevel={}", startDate, endDate, regionLevel);
        return List.of();
    }

    @Override
    public List<RegionAnomalyDTO> getRegionAnomalies(String startDate, String endDate, String regionCode, Boolean isHandled) {
        log.info("获取区域异常数据");
        return List.of();
    }

    @Override
    public Map<String, Object> getRegionDrillDown(RegionDrillDownDTO drillDownDTO) {
        log.info("区域下钻查询");
        return new HashMap<>();
    }

    @Override
    public List<RegionHeatmapDTO> getHeatmapData(String date, String metricType, String regionLevel) {
        log.info("获取热力图数据：date={}, metricType={}, regionLevel={}", date, metricType, regionLevel);
        return List.of();
    }

    @Override
    public void detectRegionAnomalies(String date) {
        log.info("检测区域异常：date={}", date);
    }

    @Override
    public void refreshRegionCache() {
        log.info("刷新区域缓存");
    }
}
