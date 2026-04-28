package com.petshop.service.impl.monitor;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.monitor.AlertLog;
import com.petshop.entity.monitor.AlertRule;
import com.petshop.entity.monitor.MonitorMetric;
import com.petshop.exception.BusinessException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.AlertLogMapper;
import com.petshop.mapper.AlertRuleMapper;
import com.petshop.mapper.MonitorMetricMapper;
import com.petshop.service.monitor.MonitorService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
public class MonitorServiceImpl extends ServiceImpl<MonitorMetricMapper, MonitorMetric> implements MonitorService {

    @Resource
    private MonitorMetricMapper monitorMetricMapper;

    @Resource
    private AlertRuleMapper alertRuleMapper;

    @Resource
    private AlertLogMapper alertLogMapper;

    @Override
    public Page<MonitorMetric> listMetrics(String metricType, String metricCategory, String status, Integer enabled, int page, int size) {
        log.info("Listing metrics with type: {}, category: {}, status: {}, enabled: {}", metricType, metricCategory, status, enabled);
        Page<MonitorMetric> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<MonitorMetric> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(metricType != null && !metricType.isEmpty(), MonitorMetric::getMetricType, metricType)
               .eq(metricCategory != null && !metricCategory.isEmpty(), MonitorMetric::getMetricCategory, metricCategory)
               .eq(status != null && !status.isEmpty(), MonitorMetric::getStatus, status)
               .eq(enabled != null, MonitorMetric::getEnabled, enabled)
               .eq(MonitorMetric::getDeleted, 0)
               .orderByDesc(MonitorMetric::getCreatedAt);
        return this.page(pageParam, wrapper);
    }

    @Override
    public MonitorMetric getMetricDetail(Integer id) {
        log.info("Getting metric detail for id: {}", id);
        MonitorMetric metric = this.getById(id);
        if (metric == null || metric.getDeleted() == 1) {
            throw new ResourceNotFoundException("监控指标不存在: " + id);
        }
        return metric;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MonitorMetric createMetric(MonitorMetric metric) {
        log.info("Creating metric: {}", metric.getMetricName());
        metric.setCreatedAt(LocalDateTime.now());
        metric.setUpdatedAt(LocalDateTime.now());
        metric.setDeleted(0);
        if (metric.getEnabled() == null) {
            metric.setEnabled(1);
        }
        if (metric.getStatus() == null) {
            metric.setStatus("normal");
        }
        this.save(metric);
        return metric;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MonitorMetric updateMetric(Integer id, MonitorMetric metric) {
        log.info("Updating metric: {}", id);
        MonitorMetric existing = getMetricDetail(id);
        metric.setId(id);
        metric.setUpdatedAt(LocalDateTime.now());
        metric.setCreatedAt(existing.getCreatedAt());
        metric.setDeleted(existing.getDeleted());
        this.updateById(metric);
        return metric;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteMetric(Integer id) {
        log.info("Deleting metric: {}", id);
        MonitorMetric metric = getMetricDetail(id);
        metric.setDeleted(1);
        metric.setUpdatedAt(LocalDateTime.now());
        this.updateById(metric);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDeleteMetrics(List<Integer> ids) {
        log.info("Batch deleting metrics: {}", ids);
        for (Integer id : ids) {
            deleteMetric(id);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MonitorMetric enableMetric(Integer id) {
        log.info("Enabling metric: {}", id);
        MonitorMetric metric = getMetricDetail(id);
        metric.setEnabled(1);
        metric.setUpdatedAt(LocalDateTime.now());
        this.updateById(metric);
        return metric;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MonitorMetric disableMetric(Integer id) {
        log.info("Disabling metric: {}", id);
        MonitorMetric metric = getMetricDetail(id);
        metric.setEnabled(0);
        metric.setUpdatedAt(LocalDateTime.now());
        this.updateById(metric);
        return metric;
    }

    @Override
    public List<MonitorMetric> getMetricsByType(String metricType) {
        log.info("Getting metrics by type: {}", metricType);
        LambdaQueryWrapper<MonitorMetric> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MonitorMetric::getMetricType, metricType)
               .eq(MonitorMetric::getEnabled, 1)
               .eq(MonitorMetric::getDeleted, 0)
               .orderByAsc(MonitorMetric::getMetricName);
        return this.list(wrapper);
    }

    @Override
    public List<MonitorMetric> getMetricsByCategory(String metricCategory) {
        log.info("Getting metrics by category: {}", metricCategory);
        LambdaQueryWrapper<MonitorMetric> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MonitorMetric::getMetricCategory, metricCategory)
               .eq(MonitorMetric::getEnabled, 1)
               .eq(MonitorMetric::getDeleted, 0)
               .orderByAsc(MonitorMetric::getMetricName);
        return this.list(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void collectMetricValue(Integer metricId) {
        log.info("Collecting metric value for id: {}", metricId);
        MonitorMetric metric = getMetricDetail(metricId);
        BigDecimal currentValue = collectValueFromSource(metric);
        metric.setLastValue(metric.getCurrentValue());
        metric.setCurrentValue(currentValue);
        metric.setLastCollectTime(LocalDateTime.now());
        metric.setUpdatedAt(LocalDateTime.now());
        checkAndUpdateStatus(metric);
        this.updateById(metric);
    }

    private BigDecimal collectValueFromSource(MonitorMetric metric) {
        String dataSourceType = metric.getDataSourceType();
        switch (dataSourceType) {
            case "api_latency":
                return BigDecimal.valueOf(Math.random() * 1000);
            case "service_availability":
                return BigDecimal.valueOf(95 + Math.random() * 5);
            case "cpu_usage":
                return BigDecimal.valueOf(Math.random() * 100);
            case "memory_usage":
                return BigDecimal.valueOf(Math.random() * 100);
            case "disk_usage":
                return BigDecimal.valueOf(Math.random() * 100);
            default:
                return BigDecimal.ZERO;
        }
    }

    private void checkAndUpdateStatus(MonitorMetric metric) {
        BigDecimal value = metric.getCurrentValue();
        BigDecimal warningMin = metric.getWarningThresholdMin();
        BigDecimal warningMax = metric.getWarningThresholdMax();
        BigDecimal thresholdMin = metric.getThresholdMin();
        BigDecimal thresholdMax = metric.getThresholdMax();
        
        if (thresholdMin != null && value.compareTo(thresholdMin) < 0) {
            metric.setStatus("critical");
        } else if (thresholdMax != null && value.compareTo(thresholdMax) > 0) {
            metric.setStatus("critical");
        } else if (warningMin != null && value.compareTo(warningMin) < 0) {
            metric.setStatus("warning");
        } else if (warningMax != null && value.compareTo(warningMax) > 0) {
            metric.setStatus("warning");
        } else {
            metric.setStatus("normal");
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchCollectMetrics(List<Integer> metricIds) {
        log.info("Batch collecting metrics: {}", metricIds);
        for (Integer metricId : metricIds) {
            collectMetricValue(metricId);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void collectAllMetrics() {
        log.info("Collecting all metrics");
        LambdaQueryWrapper<MonitorMetric> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MonitorMetric::getEnabled, 1)
               .eq(MonitorMetric::getDeleted, 0);
        List<MonitorMetric> metrics = this.list(wrapper);
        for (MonitorMetric metric : metrics) {
            collectMetricValue(metric.getId());
        }
    }

    @Override
    public BigDecimal getMetricCurrentValue(Integer metricId) {
        log.info("Getting current value for metric: {}", metricId);
        MonitorMetric metric = getMetricDetail(metricId);
        return metric.getCurrentValue();
    }

    @Override
    public Map<String, Object> getMetricStatistics(Integer metricId, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting statistics for metric: {} from {} to {}", metricId, startTime, endTime);
        MonitorMetric metric = getMetricDetail(metricId);
        Map<String, Object> stats = new HashMap<>();
        stats.put("metricId", metricId);
        stats.put("metricName", metric.getMetricName());
        stats.put("currentValue", metric.getCurrentValue());
        stats.put("lastValue", metric.getLastValue());
        stats.put("status", metric.getStatus());
        stats.put("thresholdMin", metric.getThresholdMin());
        stats.put("thresholdMax", metric.getThresholdMax());
        stats.put("warningThresholdMin", metric.getWarningThresholdMin());
        stats.put("warningThresholdMax", metric.getWarningThresholdMax());
        return stats;
    }

    @Override
    public Map<String, Object> getApiLatencyStats(String apiName, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting API latency stats for: {}", apiName);
        Map<String, Object> stats = new HashMap<>();
        stats.put("apiName", apiName);
        stats.put("avgLatency", BigDecimal.valueOf(150.5));
        stats.put("maxLatency", BigDecimal.valueOf(500.0));
        stats.put("minLatency", BigDecimal.valueOf(50.0));
        stats.put("p95Latency", BigDecimal.valueOf(350.0));
        stats.put("p99Latency", BigDecimal.valueOf(450.0));
        return stats;
    }

    @Override
    public Map<String, Object> getServiceAvailabilityStats(String serviceName, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting service availability stats for: {}", serviceName);
        Map<String, Object> stats = new HashMap<>();
        stats.put("serviceName", serviceName);
        stats.put("availability", BigDecimal.valueOf(99.95));
        stats.put("uptime", 86400 * 30);
        stats.put("downtime", 43);
        stats.put("incidentCount", 2);
        return stats;
    }

    @Override
    public Map<String, Object> getResourceUsageStats(String resourceType, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting resource usage stats for: {}", resourceType);
        Map<String, Object> stats = new HashMap<>();
        stats.put("resourceType", resourceType);
        stats.put("avgUsage", BigDecimal.valueOf(65.5));
        stats.put("maxUsage", BigDecimal.valueOf(95.0));
        stats.put("minUsage", BigDecimal.valueOf(30.0));
        stats.put("currentUsage", BigDecimal.valueOf(72.3));
        return stats;
    }

    @Override
    public List<Map<String, Object>> getApiLatencyRanking(int limit, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting API latency ranking with limit: {}", limit);
        List<Map<String, Object>> ranking = new ArrayList<>();
        for (int i = 1; i <= limit; i++) {
            Map<String, Object> item = new HashMap<>();
            item.put("rank", i);
            item.put("apiName", "/api/v1/service-" + i);
            item.put("avgLatency", BigDecimal.valueOf(100 + i * 50));
            item.put("requestCount", 10000 - i * 500);
            ranking.add(item);
        }
        return ranking;
    }

    @Override
    public List<Map<String, Object>> getServiceAvailabilityRanking(int limit, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting service availability ranking with limit: {}", limit);
        List<Map<String, Object>> ranking = new ArrayList<>();
        for (int i = 1; i <= limit; i++) {
            Map<String, Object> item = new HashMap<>();
            item.put("rank", i);
            item.put("serviceName", "service-" + i);
            item.put("availability", BigDecimal.valueOf(100 - i * 0.1).setScale(2, RoundingMode.HALF_UP));
            item.put("incidentCount", i);
            ranking.add(item);
        }
        return ranking;
    }

    @Override
    public List<Map<String, Object>> getResourceUsageRanking(int limit, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting resource usage ranking with limit: {}", limit);
        List<Map<String, Object>> ranking = new ArrayList<>();
        String[] resourceTypes = {"CPU", "Memory", "Disk", "Network"};
        for (int i = 0; i < Math.min(limit, resourceTypes.length); i++) {
            Map<String, Object> item = new HashMap<>();
            item.put("rank", i + 1);
            item.put("resourceType", resourceTypes[i]);
            item.put("avgUsage", BigDecimal.valueOf(50 + i * 15));
            item.put("peakUsage", BigDecimal.valueOf(80 + i * 5));
            ranking.add(item);
        }
        return ranking;
    }

    @Override
    public Map<String, Object> getSystemHealthOverview() {
        log.info("Getting system health overview");
        Map<String, Object> overview = new HashMap<>();
        overview.put("overallStatus", "healthy");
        overview.put("totalMetrics", this.count(new LambdaQueryWrapper<MonitorMetric>().eq(MonitorMetric::getDeleted, 0)));
        overview.put("normalCount", this.count(new LambdaQueryWrapper<MonitorMetric>().eq(MonitorMetric::getStatus, "normal").eq(MonitorMetric::getDeleted, 0)));
        overview.put("warningCount", this.count(new LambdaQueryWrapper<MonitorMetric>().eq(MonitorMetric::getStatus, "warning").eq(MonitorMetric::getDeleted, 0)));
        overview.put("criticalCount", this.count(new LambdaQueryWrapper<MonitorMetric>().eq(MonitorMetric::getStatus, "critical").eq(MonitorMetric::getDeleted, 0)));
        overview.put("lastUpdateTime", LocalDateTime.now());
        return overview;
    }

    @Override
    public List<Map<String, Object>> getAbnormalMetrics() {
        log.info("Getting abnormal metrics");
        LambdaQueryWrapper<MonitorMetric> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(MonitorMetric::getStatus, "warning", "critical")
               .eq(MonitorMetric::getEnabled, 1)
               .eq(MonitorMetric::getDeleted, 0)
               .orderByDesc(MonitorMetric::getUpdatedAt);
        List<MonitorMetric> metrics = this.list(wrapper);
        List<Map<String, Object>> result = new ArrayList<>();
        for (MonitorMetric metric : metrics) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", metric.getId());
            item.put("metricName", metric.getMetricName());
            item.put("metricType", metric.getMetricType());
            item.put("currentValue", metric.getCurrentValue());
            item.put("status", metric.getStatus());
            item.put("lastCollectTime", metric.getLastCollectTime());
            result.add(item);
        }
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void checkMetricThreshold(Integer metricId) {
        log.info("Checking threshold for metric: {}", metricId);
        MonitorMetric metric = getMetricDetail(metricId);
        if (metric.getCurrentValue() == null) {
            return;
        }
        checkAndUpdateStatus(metric);
        this.updateById(metric);
        if ("warning".equals(metric.getStatus()) || "critical".equals(metric.getStatus())) {
            triggerAlertForMetric(metric);
        }
    }

    private void triggerAlertForMetric(MonitorMetric metric) {
        LambdaQueryWrapper<AlertRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AlertRule::getMetricId, metric.getId())
               .eq(AlertRule::getEnabled, 1)
               .eq(AlertRule::getDeleted, 0);
        List<AlertRule> rules = alertRuleMapper.selectList(wrapper);
        for (AlertRule rule : rules) {
            if (shouldTriggerAlert(rule, metric.getCurrentValue())) {
                createAlertLog(rule, metric);
            }
        }
    }

    private boolean shouldTriggerAlert(AlertRule rule, BigDecimal value) {
        String conditionType = rule.getConditionType();
        BigDecimal threshold = rule.getThresholdValue();
        switch (conditionType) {
            case "gt":
                return value.compareTo(threshold) > 0;
            case "gte":
                return value.compareTo(threshold) >= 0;
            case "lt":
                return value.compareTo(threshold) < 0;
            case "lte":
                return value.compareTo(threshold) <= 0;
            case "eq":
                return value.compareTo(threshold) == 0;
            default:
                return false;
        }
    }

    private void createAlertLog(AlertRule rule, MonitorMetric metric) {
        AlertLog alertLog = new AlertLog();
        alertLog.setRuleId(rule.getId());
        alertLog.setRuleName(rule.getRuleName());
        alertLog.setMetricId(metric.getId());
        alertLog.setMetricName(metric.getMetricName());
        alertLog.setAlertLevel(rule.getAlertLevel());
        alertLog.setAlertStatus("firing");
        alertLog.setTriggerValue(metric.getCurrentValue());
        alertLog.setThresholdValue(rule.getThresholdValue());
        alertLog.setAlertTitle("监控告警: " + metric.getMetricName());
        alertLog.setAlertContent("指标 " + metric.getMetricName() + " 当前值 " + metric.getCurrentValue() + " 超过阈值 " + rule.getThresholdValue());
        alertLog.setTriggerTime(LocalDateTime.now());
        alertLog.setNotifyStatus("pending");
        alertLog.setNotifyCount(0);
        alertLog.setCreatedAt(LocalDateTime.now());
        alertLog.setUpdatedAt(LocalDateTime.now());
        alertLogMapper.insert(alertLog);
        log.warn("Alert triggered: {} - {}", alertLog.getAlertTitle(), alertLog.getAlertContent());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void checkAllMetricsThreshold() {
        log.info("Checking all metrics thresholds");
        LambdaQueryWrapper<MonitorMetric> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MonitorMetric::getEnabled, 1)
               .eq(MonitorMetric::getDeleted, 0);
        List<MonitorMetric> metrics = this.list(wrapper);
        for (MonitorMetric metric : metrics) {
            checkMetricThreshold(metric.getId());
        }
    }

    @Override
    public Map<String, Object> getMetricTrend(Integer metricId, String interval, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting metric trend for: {} with interval: {}", metricId, interval);
        MonitorMetric metric = getMetricDetail(metricId);
        Map<String, Object> trend = new HashMap<>();
        trend.put("metricId", metricId);
        trend.put("metricName", metric.getMetricName());
        trend.put("interval", interval);
        trend.put("startTime", startTime);
        trend.put("endTime", endTime);
        List<Map<String, Object>> dataPoints = new ArrayList<>();
        LocalDateTime current = startTime;
        while (current.isBefore(endTime)) {
            Map<String, Object> point = new HashMap<>();
            point.put("time", current);
            point.put("value", BigDecimal.valueOf(50 + Math.random() * 50));
            dataPoints.add(point);
            current = current.plusHours(1);
        }
        trend.put("dataPoints", dataPoints);
        return trend;
    }

    @Override
    public List<MonitorMetric> getMetricsByEntity(String entityType, Integer entityId) {
        log.info("Getting metrics for entity: {} - {}", entityType, entityId);
        LambdaQueryWrapper<MonitorMetric> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MonitorMetric::getEntityType, entityType)
               .eq(MonitorMetric::getEntityId, entityId)
               .eq(MonitorMetric::getDeleted, 0)
               .orderByAsc(MonitorMetric::getMetricName);
        return this.list(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateMetricThreshold(Integer metricId, BigDecimal thresholdMin, BigDecimal thresholdMax, BigDecimal warningThresholdMin, BigDecimal warningThresholdMax) {
        log.info("Updating thresholds for metric: {}", metricId);
        MonitorMetric metric = getMetricDetail(metricId);
        metric.setThresholdMin(thresholdMin);
        metric.setThresholdMax(thresholdMax);
        metric.setWarningThresholdMin(warningThresholdMin);
        metric.setWarningThresholdMax(warningThresholdMax);
        metric.setUpdatedAt(LocalDateTime.now());
        this.updateById(metric);
    }
}
