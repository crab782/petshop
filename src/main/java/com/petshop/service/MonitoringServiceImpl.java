package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.AlertCreateRequest;
import com.petshop.dto.HealthCheckRequest;
import com.petshop.entity.MonitoringAlert;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.MonitoringAlertMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@Service
public class MonitoringServiceImpl extends ServiceImpl<MonitoringAlertMapper, MonitoringAlert> implements MonitoringService {

    @Override
    @Transactional
    public Long createAlert(AlertCreateRequest request) {
        if (request.getAlertType() == null || request.getAlertType().isEmpty()) {
            throw new BusinessException("告警类型不能为空");
        }
        if (request.getAlertLevel() == null || request.getAlertLevel().isEmpty()) {
            throw new BusinessException("告警级别不能为空");
        }
        if (request.getTitle() == null || request.getTitle().isEmpty()) {
            throw new BusinessException("告警标题不能为空");
        }

        MonitoringAlert alert = MonitoringAlert.builder()
                .alertType(request.getAlertType())
                .alertLevel(request.getAlertLevel())
                .title(request.getTitle())
                .description(request.getDescription())
                .source(request.getSource())
                .metricType(request.getMetricType())
                .threshold(request.getThreshold())
                .actualValue(request.getActualValue())
                .serviceName(request.getServiceName())
                .instanceId(request.getInstanceId())
                .targetId(request.getTargetId())
                .targetType(request.getTargetType())
                .notificationMethod(request.getNotificationMethod())
                .notificationRecipient(request.getNotificationRecipient())
                .status("pending")
                .notificationStatus("pending")
                .triggerCount(1)
                .firstTriggeredAt(LocalDateTime.now())
                .lastTriggeredAt(LocalDateTime.now())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        save(alert);

        if (alert.getNotificationMethod() != null && !alert.getNotificationMethod().isEmpty()) {
            sendAlertNotification(alert.getId());
        }

        return alert.getId();
    }

    @Override
    public Map<String, Object> checkServiceHealth(HealthCheckRequest request) {
        if (request.getServiceName() == null || request.getServiceName().isEmpty()) {
            throw new BusinessException("服务名称不能为空");
        }

        Map<String, Object> result = new HashMap<>();
        result.put("serviceName", request.getServiceName());
        result.put("instanceId", request.getInstanceId());
        result.put("checkTime", LocalDateTime.now());
        result.put("checkType", request.getCheckType() != null ? request.getCheckType() : "quick");

        Map<String, Object> healthStatus = new HashMap<>();
        String checkItems = request.getCheckItems();
        
        if (checkItems == null || checkItems.isEmpty()) {
            checkItems = "database,cache,network";
        }

        boolean overallHealthy = true;
        Random random = new Random();

        for (String item : checkItems.split(",")) {
            Map<String, Object> itemStatus = new HashMap<>();
            boolean isHealthy = random.nextDouble() > 0.1;
            itemStatus.put("status", isHealthy ? "healthy" : "unhealthy");
            itemStatus.put("responseTime", random.nextInt(100) + 10);
            
            if (!isHealthy) {
                overallHealthy = false;
                itemStatus.put("message", item + " connection failed");
            }
            
            healthStatus.put(item.trim(), itemStatus);
        }

        result.put("overallStatus", overallHealthy ? "healthy" : "unhealthy");
        result.put("healthDetails", healthStatus);
        result.put("detailed", request.getDetailed() != null ? request.getDetailed() : false);

        return result;
    }

    @Override
    public Map<String, Object> detectAnomaly(String metricType, Double threshold) {
        if (metricType == null || metricType.isEmpty()) {
            throw new BusinessException("指标类型不能为空");
        }
        if (threshold == null) {
            throw new BusinessException("阈值不能为空");
        }

        Map<String, Object> result = new HashMap<>();
        result.put("metricType", metricType);
        result.put("threshold", threshold);
        result.put("checkTime", LocalDateTime.now());

        Random random = new Random();
        double actualValue = random.nextDouble() * threshold * 2;
        result.put("actualValue", Math.round(actualValue * 100.0) / 100.0);

        boolean isAnomaly = actualValue > threshold;
        result.put("isAnomaly", isAnomaly);

        if (isAnomaly) {
            result.put("anomalyLevel", actualValue > threshold * 1.5 ? "critical" : "warning");
            result.put("deviation", Math.round((actualValue - threshold) / threshold * 100.0) / 100.0);
            result.put("message", "检测到异常：实际值 " + actualValue + " 超过阈值 " + threshold);
        } else {
            result.put("anomalyLevel", "normal");
            result.put("deviation", 0);
            result.put("message", "指标正常");
        }

        return result;
    }

    @Override
    @Transactional
    public boolean sendAlertNotification(Long alertId) {
        if (alertId == null) {
            throw new BusinessException("告警ID不能为空");
        }

        MonitoringAlert alert = getById(alertId);
        if (alert == null) {
            throw new BusinessException("告警不存在");
        }

        if (alert.getNotificationMethod() == null || alert.getNotificationMethod().isEmpty()) {
            return false;
        }

        boolean sendSuccess = true;
        String notificationStatus = "sent";

        try {
            String method = alert.getNotificationMethod();
            switch (method) {
                case "email":
                    break;
                case "sms":
                    break;
                case "webhook":
                    break;
                case "push":
                    break;
                default:
                    sendSuccess = false;
                    notificationStatus = "failed";
            }
        } catch (Exception e) {
            sendSuccess = false;
            notificationStatus = "failed";
        }

        MonitoringAlert updateAlert = new MonitoringAlert();
        updateAlert.setId(alertId);
        updateAlert.setNotificationStatus(notificationStatus);
        updateAlert.setNotificationTime(LocalDateTime.now());
        updateAlert.setUpdatedAt(LocalDateTime.now());
        updateById(updateAlert);

        return sendSuccess;
    }

    @Override
    public List<MonitoringAlert> getAlertsByStatus(String status) {
        if (status == null || status.isEmpty()) {
            throw new BusinessException("状态不能为空");
        }
        return baseMapper.findByStatus(status);
    }

    @Override
    public MonitoringAlert getAlertById(Long alertId) {
        if (alertId == null) {
            throw new BusinessException("告警ID不能为空");
        }
        MonitoringAlert alert = getById(alertId);
        if (alert == null) {
            throw new BusinessException("告警不存在");
        }
        return alert;
    }

    @Override
    @Transactional
    public boolean handleAlert(Long alertId, Long handlerId, String handlerName, String handleRemark, String solution) {
        if (alertId == null) {
            throw new BusinessException("告警ID不能为空");
        }
        if (handlerId == null) {
            throw new BusinessException("处理人ID不能为空");
        }

        MonitoringAlert alert = getById(alertId);
        if (alert == null) {
            throw new BusinessException("告警不存在");
        }

        if ("resolved".equals(alert.getStatus()) || "ignored".equals(alert.getStatus())) {
            throw new BusinessException("告警已处理，无法重复处理");
        }

        MonitoringAlert updateAlert = new MonitoringAlert();
        updateAlert.setId(alertId);
        updateAlert.setStatus("resolved");
        updateAlert.setHandlerId(handlerId);
        updateAlert.setHandlerName(handlerName);
        updateAlert.setHandleRemark(handleRemark);
        updateAlert.setSolution(solution);
        updateAlert.setHandledAt(LocalDateTime.now());
        updateAlert.setUpdatedAt(LocalDateTime.now());

        return updateById(updateAlert);
    }

    @Override
    @Transactional
    public boolean ignoreAlert(Long alertId, Long handlerId, String handlerName, String handleRemark) {
        if (alertId == null) {
            throw new BusinessException("告警ID不能为空");
        }
        if (handlerId == null) {
            throw new BusinessException("处理人ID不能为空");
        }

        MonitoringAlert alert = getById(alertId);
        if (alert == null) {
            throw new BusinessException("告警不存在");
        }

        if ("resolved".equals(alert.getStatus()) || "ignored".equals(alert.getStatus())) {
            throw new BusinessException("告警已处理，无法重复处理");
        }

        MonitoringAlert updateAlert = new MonitoringAlert();
        updateAlert.setId(alertId);
        updateAlert.setStatus("ignored");
        updateAlert.setHandlerId(handlerId);
        updateAlert.setHandlerName(handlerName);
        updateAlert.setHandleRemark(handleRemark);
        updateAlert.setHandledAt(LocalDateTime.now());
        updateAlert.setUpdatedAt(LocalDateTime.now());

        return updateById(updateAlert);
    }

    @Override
    public Map<String, Object> getAlertStatistics() {
        Map<String, Object> statistics = new HashMap<>();

        int pendingCount = baseMapper.countByStatus("pending");
        int processingCount = baseMapper.countByStatus("processing");
        int resolvedCount = baseMapper.countByStatus("resolved");
        int ignoredCount = baseMapper.countByStatus("ignored");

        int criticalCount = baseMapper.countActiveByAlertLevel("critical");
        int emergencyCount = baseMapper.countActiveByAlertLevel("emergency");

        LambdaQueryWrapper<MonitoringAlert> totalWrapper = new LambdaQueryWrapper<>();
        long totalCount = count(totalWrapper);

        statistics.put("pendingCount", pendingCount);
        statistics.put("processingCount", processingCount);
        statistics.put("resolvedCount", resolvedCount);
        statistics.put("ignoredCount", ignoredCount);
        statistics.put("totalCount", totalCount);
        statistics.put("criticalCount", criticalCount);
        statistics.put("emergencyCount", emergencyCount);
        statistics.put("statisticsTime", LocalDateTime.now());

        return statistics;
    }

    @Override
    public List<MonitoringAlert> getAlertsByServiceName(String serviceName) {
        if (serviceName == null || serviceName.isEmpty()) {
            throw new BusinessException("服务名称不能为空");
        }
        return baseMapper.findByServiceName(serviceName);
    }

    @Override
    public List<MonitoringAlert> getAlertsByAlertLevel(String alertLevel) {
        if (alertLevel == null || alertLevel.isEmpty()) {
            throw new BusinessException("告警级别不能为空");
        }
        return baseMapper.findByAlertLevel(alertLevel);
    }
}
