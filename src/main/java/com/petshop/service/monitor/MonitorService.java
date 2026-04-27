package com.petshop.service.monitor;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.monitor.MonitorMetric;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface MonitorService extends IService<MonitorMetric> {

    Page<MonitorMetric> listMetrics(String metricType, String metricCategory, String status, Integer enabled, int page, int size);

    MonitorMetric getMetricDetail(Integer id);

    MonitorMetric createMetric(MonitorMetric metric);

    MonitorMetric updateMetric(Integer id, MonitorMetric metric);

    void deleteMetric(Integer id);

    void batchDeleteMetrics(List<Integer> ids);

    MonitorMetric enableMetric(Integer id);

    MonitorMetric disableMetric(Integer id);

    List<MonitorMetric> getMetricsByType(String metricType);

    List<MonitorMetric> getMetricsByCategory(String metricCategory);

    void collectMetricValue(Integer metricId);

    void batchCollectMetrics(List<Integer> metricIds);

    void collectAllMetrics();

    BigDecimal getMetricCurrentValue(Integer metricId);

    Map<String, Object> getMetricStatistics(Integer metricId, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getApiLatencyStats(String apiName, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getServiceAvailabilityStats(String serviceName, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getResourceUsageStats(String resourceType, LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getApiLatencyRanking(int limit, LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getServiceAvailabilityRanking(int limit, LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getResourceUsageRanking(int limit, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getSystemHealthOverview();

    List<Map<String, Object>> getAbnormalMetrics();

    void checkMetricThreshold(Integer metricId);

    void checkAllMetricsThreshold();

    Map<String, Object> getMetricTrend(Integer metricId, String interval, LocalDateTime startTime, LocalDateTime endTime);

    List<MonitorMetric> getMetricsByEntity(String entityType, Integer entityId);

    void updateMetricThreshold(Integer metricId, BigDecimal thresholdMin, BigDecimal thresholdMax, BigDecimal warningThresholdMin, BigDecimal warningThresholdMax);
}
