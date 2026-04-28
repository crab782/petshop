package com.petshop.service.monitor;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.monitor.MonitorMetric;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface BusinessMonitorService extends IService<MonitorMetric> {

    Map<String, Object> getOrderStats(LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getOrderTrend(String interval, LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getOrderRanking(String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getUserActivityStats(LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getUserActivityTrend(String interval, LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getUserActivityRanking(String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getTransactionStats(LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getTransactionTrend(String interval, LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getTransactionRanking(String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getBusinessOverview();

    List<Map<String, Object>> getBusinessAlerts();

    Map<String, Object> getServiceOrderStats(Integer merchantId, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getProductOrderStats(Integer merchantId, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getMerchantRevenueStats(Integer merchantId, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getPlatformRevenueStats(LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getTopMerchants(String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getTopServices(String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getTopProducts(String orderBy, int limit, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getUserRetentionStats(LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getConversionRateStats(LocalDateTime startTime, LocalDateTime endTime);

    void collectBusinessMetrics();

    Map<String, Object> getRealtimeBusinessStats();
}
