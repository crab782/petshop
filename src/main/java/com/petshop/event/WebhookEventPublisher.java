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

@Slf4j
@Component
@RequiredArgsConstructor
public class WebhookEventPublisher {

    private final ApplicationEventPublisher eventPublisher;
    private final WebhookEventService webhookEventService;
    private final WebhookSubscriptionService webhookSubscriptionService;
    private final ObjectMapper objectMapper;

    public void publishEvent(String eventType, Object eventData) {
        log.info("发布 Webhook 事件：{}", eventType);
        
        WebhookEventData webhooksEventData = new WebhookEventData();
        webhooksEventData.setEventType(eventType);
        webhooksEventData.setEventData(eventData);
        webhooksEventData.setTimestamp(LocalDateTime.now());
        
        eventPublisher.publishEvent(webhooksEventData);
    }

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

                    sendWebhook(webhookEvent);
                    
                } catch (Exception e) {
                    log.error("创建 Webhook 事件失败，订阅 ID: {}, 事件类型：{}", 
                            subscription.getId(), event.getEventType(), e);
                }
            }

        } catch (Exception e) {
            log.error("处理 Webhook 事件失败", e);
        }
    }

    private void sendWebhook(WebhookEvent event) {
        log.info("发送 Webhook 事件，eventId: {}", event.getId());
    }

    public void publishEventSync(String eventType, Object eventData) {
        handleEvent(new WebhookEventData(eventType, eventData, LocalDateTime.now()));
    }
}
