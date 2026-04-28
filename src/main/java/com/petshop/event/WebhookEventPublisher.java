package com.petshop.event;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.api.WebhookEvent;
import com.petshop.entity.api.WebhookSubscription;
import com.petshop.service.api.WebhookEventService;
import com.petshop.service.api.WebhookSubscriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Webhook 事件发布器
 * 发布 Webhook 事件到事件总线
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class WebhookEventPublisher {

    private final ApplicationEventPublisher eventPublisher;
    private final WebhookEventService webhookEventService;
    private final WebhookSubscriptionService webhookSubscriptionService;
    private final ObjectMapper objectMapper;

    /**
     * 发布事件
     *
     * @param eventType 事件类型
     * @param eventData 事件数据
     */
    public void publishEvent(String eventType, Object eventData) {
        log.info("发布 Webhook 事件：{}", eventType);
        
        WebhookEventData webhooksEventData = new WebhookEventData();
        webhooksEventData.setEventType(eventType);
        webhooksEventData.setEventData(eventData);
        webhooksEventData.setTimestamp(LocalDateTime.now());
        
        eventPublisher.publishEvent(webhooksEventData);
    }

    /**
     * 异步处理事件（事务提交后）
     */
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleEvent(WebhookEventData event) {
        log.info("处理 Webhook 事件：{}", event.getEventType());
        
        try {
            List<WebhookSubscription> subscriptions = webhookSubscriptionService.getSubscriptionsByEventType(event.getEventType());
            
            if (subscriptions.isEmpty()) {
                log.info("没有找到订阅事件类型 {} 的订阅", event.getEventType());
                return;
            }

            String eventDataJson = objectMapper.writeValueAsString(event.getEventData());

            for (WebhookSubscription subscription : subscriptions) {
                try {
                    WebhookEvent webhookEvent = webhookEventService.createEvent(
                            subscription.getId(),
                            event.getEventType(),
                            eventDataJson
                    );

                    webhookSubscriptionService.sendWebhook(webhookEvent);
                    
                } catch (Exception e) {
                    log.error("创建 Webhook 事件失败，订阅 ID: {}, 事件类型：{}", 
                            subscription.getId(), event.getEventType(), e);
                }
            }

        } catch (Exception e) {
            log.error("处理 Webhook 事件失败", e);
        }
    }

    /**
     * 同步发布事件（用于测试或特殊场景）
     */
    public void publishEventSync(String eventType, Object eventData) {
        handleEvent(new WebhookEventData(eventType, eventData, LocalDateTime.now()));
    }
}
