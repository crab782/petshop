package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.AlertCreateRequest;
import com.petshop.dto.HealthCheckRequest;
import com.petshop.entity.MonitoringAlert;

import java.util.List;
import java.util.Map;

public interface MonitoringService extends IService<MonitoringAlert> {

    Long createAlert(AlertCreateRequest request);

    Map<String, Object> checkServiceHealth(HealthCheckRequest request);

    Map<String, Object> detectAnomaly(String metricType, Double threshold);

    boolean sendAlertNotification(Long alertId);

    List<MonitoringAlert> getAlertsByStatus(String status);

    MonitoringAlert getAlertById(Long alertId);

    boolean handleAlert(Long alertId, Long handlerId, String handlerName, String handleRemark, String solution);

    boolean ignoreAlert(Long alertId, Long handlerId, String handlerName, String handleRemark);

    Map<String, Object> getAlertStatistics();

    List<MonitoringAlert> getAlertsByServiceName(String serviceName);

    List<MonitoringAlert> getAlertsByAlertLevel(String alertLevel);
}
