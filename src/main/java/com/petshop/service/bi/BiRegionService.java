package com.petshop.service.bi;

import java.util.List;
import java.util.Map;

public interface BiRegionService {

    List<Map<String, Object>> getRegionStats(String regionLevel, String metricType);

    List<Map<String, Object>> getRegionAnomalies(String startDate, String endDate);

    Map<String, Object> detectAnomalies();

    Map<String, Object> drillDown(String regionCode, String metricType);
}
