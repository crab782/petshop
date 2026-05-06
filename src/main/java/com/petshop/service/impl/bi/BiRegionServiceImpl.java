package com.petshop.service.impl.bi;

import com.petshop.service.bi.impl.BiRegionServiceImpl;


import com.petshop.dto.bi.RegionAnomalyDTO;
import com.petshop.dto.bi.RegionDrillDownDTO;
import com.petshop.dto.bi.RegionHeatmapDTO;
import com.petshop.dto.bi.RegionStatsDTO;
import com.petshop.service.bi.BiRegionService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class BiRegionServiceImpl implements BiRegionService {

    @Override
    public List<RegionStatsDTO> getRegionStats(String startDate, String endDate, String regionLevel) {
        return List.of();
    }

    @Override
    public List<RegionAnomalyDTO> getRegionAnomalies(String startDate, String endDate, String regionCode, Boolean isHandled) {
        return List.of();
    }

    @Override
    public Map<String, Object> getRegionDrillDown(RegionDrillDownDTO drillDownDTO) {
        return Map.of();
    }

    @Override
    public List<RegionHeatmapDTO> getHeatmapData(String date, String metricType, String regionLevel) {
        return List.of();
    }

    @Override
    public void detectRegionAnomalies(String date) {
        // TODO: implement
    }

    @Override
    public void refreshRegionCache() {
        // TODO: implement
    }
}
