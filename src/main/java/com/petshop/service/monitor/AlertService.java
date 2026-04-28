package com.petshop.service.monitor;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.monitor.AlertRule;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface AlertService extends IService<AlertRule> {

    Page<AlertRule> listRules(String ruleType, String alertLevel, Integer enabled, int page, int size);

    AlertRule getRuleDetail(Integer id);

    AlertRule createRule(AlertRule rule);

    AlertRule updateRule(Integer id, AlertRule rule);

    void deleteRule(Integer id);

    void batchDeleteRules(List<Integer> ids);

    AlertRule enableRule(Integer id);

    AlertRule disableRule(Integer id);

    List<AlertRule> getRulesByType(String ruleType);

    List<AlertRule> getRulesByLevel(String alertLevel);

    List<AlertRule> getRulesByMetric(Integer metricId);

    void triggerAlert(Integer ruleId, BigDecimal triggerValue);

    void checkAndTriggerAlerts();

    void acknowledgeAlert(Integer alertLogId, Integer acknowledgedBy, String note);

    void handleAlert(Integer alertLogId, Integer handledBy, String handleResult, String handleNote);

    void resolveAlert(Integer alertLogId);

    Map<String, Object> getAlertStatistics(LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getAlertTrend(String interval, LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getAlertDistribution(String groupBy, LocalDateTime startTime, LocalDateTime endTime);

    void sendNotification(Integer alertLogId, String channel, String receiverType, Integer receiverId);

    void retryFailedNotifications();

    Map<String, Object> getNotificationStatistics(LocalDateTime startTime, LocalDateTime endTime);

    List<AlertRule> getRulesByEntity(String entityType, Integer entityId);

    void updateRuleThreshold(Integer ruleId, BigDecimal thresholdValue, BigDecimal thresholdUpper);

    void updateRuleNotifyConfig(Integer ruleId, String notifyChannels, String notifyReceivers);

    void testRule(Integer ruleId);
}
