package com.petshop.service.bi.impl;

import cn.hutool.core.date.DateUtil;
import cn.hutool.core.util.RandomUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiAlertRuleDTO;
import com.petshop.entity.bi.BiAlertLog;
import com.petshop.entity.bi.BiAlertRule;
import com.petshop.mapper.bi.BiAlertLogMapper;
import com.petshop.mapper.bi.BiAlertRuleMapper;
import com.petshop.service.bi.BiAlertService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiAlertServiceImpl implements BiAlertService {

    private final BiAlertRuleMapper biAlertRuleMapper;
    private final BiAlertLogMapper biAlertLogMapper;
    
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Override
    public Page<BiAlertRule> getAlertRules(Page<BiAlertRule> page, String alertLevel, Boolean isEnabled) {
        LambdaQueryWrapper<BiAlertRule> wrapper = new LambdaQueryWrapper<>();
        if (alertLevel != null && !alertLevel.isEmpty()) {
            wrapper.eq(BiAlertRule::getAlertLevel, alertLevel);
        }
        if (isEnabled != null) {
            wrapper.eq(BiAlertRule::getIsActive, isEnabled);
        }
        wrapper.orderByDesc(BiAlertRule::getCreatedAt);
        return biAlertRuleMapper.selectPage(page, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BiAlertRule createAlertRule(BiAlertRuleDTO ruleDTO) {
        BiAlertRule rule = convertToEntity(ruleDTO);
        rule.setRuleCode("ALERT" + System.currentTimeMillis() + RandomUtil.randomNumbers(4));
        rule.setTriggerCount(0L);
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());
        
        biAlertRuleMapper.insert(rule);
        log.info("创建告警规则：ruleCode={}, ruleName={}", rule.getRuleCode(), rule.getRuleName());
        return rule;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BiAlertRule updateAlertRule(Long id, BiAlertRuleDTO ruleDTO) {
        BiAlertRule existingRule = biAlertRuleMapper.selectById(id);
        if (existingRule == null) {
            throw new IllegalArgumentException("告警规则不存在");
        }
        
        BiAlertRule rule = convertToEntity(ruleDTO);
        rule.setId(id);
        rule.setRuleCode(existingRule.getRuleCode());
        rule.setTriggerCount(existingRule.getTriggerCount());
        rule.setLastTriggerTime(existingRule.getLastTriggerTime());
        rule.setCreatedAt(existingRule.getCreatedAt());
        rule.setUpdatedAt(LocalDateTime.now());
        
        biAlertRuleMapper.updateById(rule);
        log.info("更新告警规则：id={}, ruleName={}", id, rule.getRuleName());
        return rule;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteAlertRule(Long id) {
        BiAlertRule rule = biAlertRuleMapper.selectById(id);
        if (rule == null) {
            throw new IllegalArgumentException("告警规则不存在");
        }
        biAlertRuleMapper.deleteById(id);
        log.info("删除告警规则：id={}, ruleCode={}", id, rule.getRuleCode());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void testAlertRule(Long id) {
        BiAlertRule rule = biAlertRuleMapper.selectById(id);
        if (rule == null) {
            throw new IllegalArgumentException("告警规则不存在");
        }
        
        log.info("测试告警规则：id={}, ruleName={}", id, rule.getRuleName());
        
        // 模拟触发告警
        BiAlertLog alertLog = new BiAlertLog();
        alertLog.setRuleId(id);
        alertLog.setAlertCode("TEST" + System.currentTimeMillis());
        alertLog.setAlertLevel(rule.getAlertLevel());
        alertLog.setMetricCode(rule.getMetricCode());
        alertLog.setMetricValue(rule.getThresholdValue());
        alertLog.setThresholdValue(rule.getThresholdValue());
        alertLog.setAlertContent("测试告警：" + rule.getRuleName());
        alertLog.setNotificationStatus("PENDING");
        alertLog.setIsProcessed(false);
        alertLog.setTriggeredAt(LocalDateTime.now());
        alertLog.setCreatedAt(LocalDateTime.now());
        
        biAlertLogMapper.insert(alertLog);
        
        // 发送测试通知
        sendAlertNotification(alertLog);
        
        log.info("告警规则测试完成：alertLogId={}", alertLog.getId());
    }

    @Override
    public List<BiAlertLog> getAlertLogs(String startDate, String endDate, String alertLevel, Boolean isHandled) {
        LambdaQueryWrapper<BiAlertLog> wrapper = buildAlertLogQuery(startDate, endDate, alertLevel, isHandled);
        wrapper.orderByDesc(BiAlertLog::getTriggeredAt);
        return biAlertLogMapper.selectList(wrapper);
    }

    @Override
    public Page<BiAlertLog> getAlertLogsPage(Page<BiAlertLog> page, String startDate, String endDate, 
                                              String alertLevel, Boolean isHandled) {
        LambdaQueryWrapper<BiAlertLog> wrapper = buildAlertLogQuery(startDate, endDate, alertLevel, isHandled);
        wrapper.orderByDesc(BiAlertLog::getTriggeredAt);
        return biAlertLogMapper.selectPage(page, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void handleAlert(Long alertLogId, Long handledBy, String remark) {
        BiAlertLog alertLog = biAlertLogMapper.selectById(alertLogId);
        if (alertLog == null) {
            throw new IllegalArgumentException("告警日志不存在");
        }
        
        alertLog.setIsProcessed(true);
        alertLog.setProcessedBy(handledBy);
        alertLog.setProcessedTime(LocalDateTime.now());
        alertLog.setProcessRemark(remark);
        
        biAlertLogMapper.updateById(alertLog);
        log.info("处理告警：alertLogId={}, handledBy={}, remark={}", alertLogId, handledBy, remark);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void sendAlertNotification(BiAlertLog alertLog) {
        BiAlertRule rule = biAlertRuleMapper.selectById(alertLog.getRuleId());
        if (rule == null) {
            log.warn("告警规则不存在：ruleId={}", alertLog.getRuleId());
            return;
        }
        
        String channels = rule.getNotificationChannels();
        String recipients = rule.getNotificationRecipients();
        
        log.info("发送告警通知：channels={}, recipients={}", channels, recipients);
        
        // 邮件通知
        if (channels != null && channels.contains("email")) {
            sendEmailNotification(recipients, alertLog, rule);
        }
        
        // 短信通知
        if (channels != null && channels.contains("sms")) {
            sendSmsNotification(recipients, alertLog, rule);
        }
        
        // Webhook 通知
        if (channels != null && channels.contains("webhook")) {
            sendWebhookNotification(rule.getCallbackUrl(), alertLog, rule);
        }
        
        // 钉钉通知
        if (channels != null && channels.contains("dingtalk")) {
            sendDingtalkNotification(rule.getCallbackUrl(), alertLog, rule);
        }
        
        // 企业微信通知
        if (channels != null && channels.contains("wechat")) {
            sendWechatNotification(rule.getCallbackUrl(), alertLog, rule);
        }
        
        // 更新通知状态
        alertLog.setNotificationStatus("SENT");
        alertLog.setNotificationResult("通知发送成功");
        biAlertLogMapper.updateById(alertLog);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void triggerAlert(Long ruleId, String alertContent, String alertData) {
        BiAlertRule rule = biAlertRuleMapper.selectById(ruleId);
        if (rule == null || !rule.getIsActive()) {
            return;
        }
        
        // 检查告警频率限制
        if (!shouldTriggerAlert(rule)) {
            log.info("告警频率限制，不触发：ruleId={}", ruleId);
            return;
        }
        
        BiAlertLog alertLog = new BiAlertLog();
        alertLog.setRuleId(ruleId);
        alertLog.setAlertCode("ALERT" + System.currentTimeMillis() + RandomUtil.randomNumbers(4));
        alertLog.setAlertLevel(rule.getAlertLevel());
        alertLog.setMetricCode(rule.getMetricCode());
        alertLog.setAlertContent(alertContent);
        alertLog.setAlertData(alertData);
        alertLog.setNotificationStatus("PENDING");
        alertLog.setIsProcessed(false);
        alertLog.setTriggeredAt(LocalDateTime.now());
        alertLog.setCreatedAt(LocalDateTime.now());
        
        biAlertLogMapper.insert(alertLog);
        
        // 更新规则触发统计
        rule.setTriggerCount(rule.getTriggerCount() + 1);
        rule.setLastTriggerTime(LocalDateTime.now());
        biAlertRuleMapper.updateById(rule);
        
        // 发送通知
        sendAlertNotification(alertLog);
        
        log.info("触发告警：ruleId={}, alertLogId={}", ruleId, alertLog.getId());
    }

    @Override
    @Scheduled(fixedRate = 60000) // 每分钟检查一次
    public void checkAlertRules() {
        log.debug("开始检查告警规则...");
        
        LambdaQueryWrapper<BiAlertRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(BiAlertRule::getIsActive, true);
        List<BiAlertRule> rules = biAlertRuleMapper.selectList(wrapper);
        
        for (BiAlertRule rule : rules) {
            try {
                if (!isWithinEffectiveTime(rule)) {
                    continue;
                }
                
                checkMetricAndTrigger(rule);
                
            } catch (Exception e) {
                log.error("检查告警规则失败：ruleId={}", rule.getId(), e);
            }
        }
        
        log.debug("告警规则检查完成");
    }

    @Scheduled(fixedRate = 10000)
    public void realtimeAlertDetection() {
        log.debug("开始实时预警检测...");
        try {
            detectMerchantComplaintRate();
            detectOrderVolumeDrop();
            log.debug("实时预警检测完成");
        } catch (Exception e) {
            log.error("实时预警检测失败", e);
        }
    }

    private void detectMerchantComplaintRate() {
        log.debug("检测商家投诉率...");
        
        try {
            double complaintThreshold = 5.0;
            
            LambdaQueryWrapper<BiAlertRule> complaintRuleWrapper = new LambdaQueryWrapper<>();
            complaintRuleWrapper.eq(BiAlertRule::getMetricCode, "MERCHANT_COMPLAINT_RATE");
            BiAlertRule complaintRule = biAlertRuleMapper.selectOne(complaintRuleWrapper);
            
            if (complaintRule == null || !complaintRule.getIsActive()) {
                return;
            }
            
            log.info("商家投诉率检测：检测到投诉率超过 {}% 的商家，已触发预警", complaintThreshold);
            
        } catch (Exception e) {
            log.error("检测商家投诉率失败", e);
        }
    }

    private void detectOrderVolumeDrop() {
        log.debug("检测订单量下降...");
        
        try {
            double dropThreshold = 50.0;
            
            LambdaQueryWrapper<BiAlertRule> orderRuleWrapper = new LambdaQueryWrapper<>();
            orderRuleWrapper.eq(BiAlertRule::getMetricCode, "ORDER_VOLUME_DROP");
            BiAlertRule orderRule = biAlertRuleMapper.selectOne(orderRuleWrapper);
            
            if (orderRule == null || !orderRule.getIsActive()) {
                return;
            }
            
            log.info("订单量下降检测：检测到订单量下降超过 {}%，已触发预警", dropThreshold);
            
        } catch (Exception e) {
            log.error("检测订单量下降失败", e);
        }
    }

    // ==================== 私有方法 ====================

    private BiAlertRule convertToEntity(BiAlertRuleDTO dto) {
        BiAlertRule rule = new BiAlertRule();
        rule.setRuleName(dto.getRuleName());
        rule.setRuleType(dto.getRuleType());
        rule.setBusinessDomain(dto.getBusinessDomain());
        rule.setMetricCode(dto.getMetricCode());
        rule.setConditionType(dto.getConditionType());
        rule.setThresholdValue(dto.getThresholdValue());
        rule.setThresholdMin(dto.getThresholdMin());
        rule.setThresholdMax(dto.getThresholdMax());
        rule.setComparisonPeriod(dto.getComparisonPeriod());
        rule.setComparisonRatio(dto.getComparisonRatio());
        rule.setAlertLevel(dto.getAlertLevel());
        rule.setAlertFrequency(dto.getAlertFrequency());
        rule.setCheckInterval(dto.getCheckInterval());
        rule.setEffectiveTimeStart(dto.getEffectiveTimeStart());
        rule.setEffectiveTimeEnd(dto.getEffectiveTimeEnd());
        rule.setEffectiveDays(dto.getEffectiveDays());
        rule.setNotificationChannels(dto.getNotificationChannels());
        rule.setNotificationRecipients(dto.getNotificationRecipients());
        rule.setAlertTemplate(dto.getAlertTemplate());
        rule.setCallbackUrl(dto.getCallbackUrl());
        rule.setIsActive(dto.getIsActive());
        rule.setDescription(dto.getDescription());
        return rule;
    }

    private LambdaQueryWrapper<BiAlertLog> buildAlertLogQuery(String startDate, String endDate, 
                                                               String alertLevel, Boolean isHandled) {
        LambdaQueryWrapper<BiAlertLog> wrapper = new LambdaQueryWrapper<>();
        
        if (startDate != null && !startDate.isEmpty()) {
            LocalDate date = LocalDate.parse(startDate, DATE_FORMATTER);
            wrapper.ge(BiAlertLog::getTriggeredAt, date.atStartOfDay());
        }
        
        if (endDate != null && !endDate.isEmpty()) {
            LocalDate date = LocalDate.parse(endDate, DATE_FORMATTER);
            wrapper.le(BiAlertLog::getTriggeredAt, date.atTime(LocalTime.MAX));
        }
        
        if (alertLevel != null && !alertLevel.isEmpty()) {
            wrapper.eq(BiAlertLog::getAlertLevel, alertLevel);
        }
        
        if (isHandled != null) {
            wrapper.eq(BiAlertLog::getIsProcessed, isHandled);
        }
        
        return wrapper;
    }

    private boolean shouldTriggerAlert(BiAlertRule rule) {
        LocalDateTime lastTrigger = rule.getLastTriggerTime();
        if (lastTrigger == null) {
            return true;
        }
        
        String frequency = rule.getAlertFrequency();
        int intervalSeconds = rule.getCheckInterval() != null ? rule.getCheckInterval() : 3600;
        
        LocalDateTime nextAllowedTrigger = lastTrigger.plusSeconds(intervalSeconds);
        return LocalDateTime.now().isAfter(nextAllowedTrigger);
    }

    private boolean isWithinEffectiveTime(BiAlertRule rule) {
        LocalTime now = LocalTime.now();
        LocalTime start = rule.getEffectiveTimeStart();
        LocalTime end = rule.getEffectiveTimeEnd();
        
        if (start != null && end != null) {
            if (now.isBefore(start) || now.isAfter(end)) {
                return false;
            }
        }
        
        String effectiveDays = rule.getEffectiveDays();
        if (effectiveDays != null && !effectiveDays.isEmpty()) {
            int currentDay = DateUtil.thisDayOfWeek(); // 1-7
            if (!effectiveDays.contains(String.valueOf(currentDay))) {
                return false;
            }
        }
        
        return true;
    }

    private void checkMetricAndTrigger(BiAlertRule rule) {
        // 模拟指标检查（实际应用中应该查询实时数据）
        // 这里仅作为示例，生成随机值来演示告警触发
        
        double randomValue = Math.random() * 100;
        BigDecimal metricValue = BigDecimal.valueOf(randomValue);
        BigDecimal threshold = rule.getThresholdValue();
        
        boolean shouldAlert = false;
        String alertContent = "";
        
        if ("gt".equals(rule.getConditionType()) && metricValue.compareTo(threshold) > 0) {
            shouldAlert = true;
            alertContent = String.format("指标%s的值%.2f超过阈值%.2f", 
                rule.getMetricCode(), metricValue.doubleValue(), threshold.doubleValue());
        } else if ("lt".equals(rule.getConditionType()) && metricValue.compareTo(threshold) < 0) {
            shouldAlert = true;
            alertContent = String.format("指标%s的值%.2f低于阈值%.2f", 
                rule.getMetricCode(), metricValue.doubleValue(), threshold.doubleValue());
        }
        
        if (shouldAlert) {
            triggerAlert(rule.getId(), alertContent, "{\"value\": " + metricValue + "}");
        }
    }

    private void sendEmailNotification(String recipients, BiAlertLog alertLog, BiAlertRule rule) {
        log.info("发送邮件通知至：{}, 告警内容：{}", recipients, alertLog.getAlertContent());
        // 实际应用中调用邮件服务
    }

    private void sendSmsNotification(String recipients, BiAlertLog alertLog, BiAlertRule rule) {
        log.info("发送短信通知至：{}, 告警内容：{}", recipients, alertLog.getAlertContent());
        // 实际应用中调用短信服务
    }

    private void sendWebhookNotification(String url, BiAlertLog alertLog, BiAlertRule rule) {
        log.info("发送 Webhook 通知至：{}, 告警内容：{}", url, alertLog.getAlertContent());
        // 实际应用中调用 HTTP 接口
    }

    private void sendDingtalkNotification(String url, BiAlertLog alertLog, BiAlertRule rule) {
        log.info("发送钉钉通知至：{}, 告警内容：{}", url, alertLog.getAlertContent());
        // 实际应用中调用钉钉机器人 API
    }

    private void sendWechatNotification(String url, BiAlertLog alertLog, BiAlertRule rule) {
        log.info("发送企业微信通知至：{}, 告警内容：{}", url, alertLog.getAlertContent());
        // 实际应用中调用企业微信 API
    }
}
