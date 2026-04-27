package com.petshop.security.event;

import com.petshop.entity.Notification;
import com.petshop.entity.risk.RiskSecurityEvent;
import com.petshop.mapper.RiskSecurityEventMapper;
import com.petshop.service.NotificationService;
import com.petshop.service.risk.RiskWarningService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class SecurityEventListener {

    private final RiskSecurityEventMapper securityEventMapper;
    private final NotificationService notificationService;
    private final RiskWarningService riskWarningService;

    @Async
    @EventListener
    public void handleSecurityEvent(SecurityEvent event) {
        log.info("接收到安全事件：type={}, level={}, description={}", 
                event.getEventType(), event.getEventLevel(), event.getDescription());

        try {
            RiskSecurityEvent securityEvent = saveSecurityEvent(event);
            
            if (shouldNotify(event)) {
                sendNotification(event, securityEvent);
            }
            
            if (shouldTriggerWarning(event)) {
                triggerWarning(event, securityEvent);
            }
            
            if (shouldEscalate(event)) {
                escalateEvent(event, securityEvent);
            }
            
            log.info("安全事件处理完成：eventId={}", securityEvent.getId());
        } catch (Exception e) {
            log.error("处理安全事件失败：{}", e.getMessage(), e);
        }
    }

    private RiskSecurityEvent saveSecurityEvent(SecurityEvent event) {
        RiskSecurityEvent securityEvent = new RiskSecurityEvent();
        securityEvent.setEventType(event.getEventType());
        securityEvent.setEventLevel(event.getEventLevel());
        securityEvent.setSourceIp(event.getSourceIp());
        securityEvent.setTargetUrl(event.getTargetUrl());
        securityEvent.setUserId(event.getUserId());
        securityEvent.setSessionId(event.getSessionId());
        securityEvent.setDescription(event.getDescription());
        securityEvent.setStatus("pending");
        
        if (event.getEvidence() != null && !event.getEvidence().isEmpty()) {
            securityEvent.setEvidence(event.getEvidence().toString());
        }
        
        securityEventMapper.insert(securityEvent);
        return securityEvent;
    }

    private boolean shouldNotify(SecurityEvent event) {
        return "high".equalsIgnoreCase(event.getEventLevel()) || 
               "critical".equalsIgnoreCase(event.getEventLevel());
    }

    private void sendNotification(SecurityEvent event, RiskSecurityEvent securityEvent) {
        Notification notification = new Notification();
        notification.setUserId(event.getUserId());
        notification.setType("security_alert");
        notification.setTitle("安全警告：" + event.getEventType());
        notification.setSummary(event.getDescription());
        notification.setContent(buildNotificationContent(event, securityEvent));
        notification.setIsRead(false);
        
        notificationService.createNotification(notification);
        log.info("已发送站内信通知：userId={}, eventId={}", event.getUserId(), securityEvent.getId());
    }

    private String buildNotificationContent(SecurityEvent event, RiskSecurityEvent securityEvent) {
        StringBuilder content = new StringBuilder();
        content.append("尊敬的用户，\n\n");
        content.append("系统检测到以下安全事件：\n\n");
        content.append("事件类型：").append(event.getEventType()).append("\n");
        content.append("事件级别：").append(event.getEventLevel()).append("\n");
        content.append("发生时间：").append(event.getTimestamp()).append("\n");
        if (event.getSourceIp() != null) {
            content.append("来源 IP：").append(event.getSourceIp()).append("\n");
        }
        if (event.getTargetUrl() != null) {
            content.append("目标 URL：").append(event.getTargetUrl()).append("\n");
        }
        content.append("事件描述：").append(event.getDescription()).append("\n\n");
        content.append("请您及时关注并处理，确保账户安全。\n\n");
        content.append("系统安全中心");
        return content.toString();
    }

    private boolean shouldTriggerWarning(SecurityEvent event) {
        return "critical".equalsIgnoreCase(event.getEventLevel()) ||
               "unauthorized_access".equalsIgnoreCase(event.getEventType()) ||
               "privilege_escalation".equalsIgnoreCase(event.getEventType());
    }

    private void triggerWarning(SecurityEvent event, RiskSecurityEvent securityEvent) {
        try {
            riskWarningService.triggerWarning(
                "security",
                event.getEventLevel(),
                "安全事件预警：" + event.getEventType(),
                event.getDescription(),
                "{\"eventId\":" + securityEvent.getId() + "}"
            );
            log.info("已触发安全预警：eventId={}", securityEvent.getId());
        } catch (Exception e) {
            log.error("触发预警失败：{}", e.getMessage());
        }
    }

    private boolean shouldEscalate(SecurityEvent event) {
        return "critical".equalsIgnoreCase(event.getEventLevel()) ||
               ("high".equalsIgnoreCase(event.getEventLevel()) && 
                ("data_leak".equalsIgnoreCase(event.getEventType()) ||
                 "malware".equalsIgnoreCase(event.getEventType())));
    }

    private void escalateEvent(SecurityEvent event, RiskSecurityEvent securityEvent) {
        log.warn("安全事件升级通知：eventId={}, type={}, level={}", 
                securityEvent.getId(), event.getEventType(), event.getEventLevel());
    }
}
