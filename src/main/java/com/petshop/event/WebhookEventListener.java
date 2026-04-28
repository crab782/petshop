package com.petshop.event;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.api.WebhookEvent;
import com.petshop.service.api.WebhookEventService;
import com.petshop.service.api.WebhookSubscriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Webhook 事件监听器
 * 监听并处理失败的事件重试
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class WebhookEventListener {

    private final WebhookEventService webhookEventService;
    private final WebhookSubscriptionService webhookSubscriptionService;

    /**
     * 定时重试失败的 Webhook 事件
     * 每 5 分钟执行一次
     */
    @Scheduled(fixedRate = 300000)
    public void retryFailedEvents() {
        log.info("开始重试失败的 Webhook 事件");
        
        try {
            List<WebhookEvent> failedEvents = webhookEventService.getFailedEvents(50);
            
            if (failedEvents.isEmpty()) {
                log.info("没有需要重试的 Webhook 事件");
                return;
            }

            log.info("找到 {} 个需要重试的 Webhook 事件", failedEvents.size());

            int successCount = 0;
            int failCount = 0;

            for (WebhookEvent event : failedEvents) {
                try {
                    boolean success = webhookSubscriptionService.sendWebhook(event);
                    
                    if (success) {
                        webhookEventService.updateEventStatus(event.getId(), "success", 200, "重试成功");
                        successCount++;
                        log.info("Webhook 重试成功，事件 ID: {}", event.getId());
                    } else {
                        webhookEventService.incrementRetryCount(event.getId());
                        failCount++;
                    }
                } catch (Exception e) {
                    log.error("Webhook 重试失败，事件 ID: {}", event.getId(), e);
                    webhookEventService.incrementRetryCount(event.getId());
                    failCount++;
                }
            }

            log.info("Webhook 重试完成，成功：{}, 失败：{}", successCount, failCount);
            
        } catch (Exception e) {
            log.error("重试失败的 Webhook 事件时发生异常", e);
        }
    }

    /**
     * 清理过期事件（每天凌晨 2 点执行）
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void cleanupExpiredEvents() {
        log.info("开始清理过期的 Webhook 事件");
        
        try {
            java.time.LocalDateTime expiryDate = java.time.LocalDateTime.now().minusDays(30);
            
            LambdaQueryWrapper<WebhookEvent> wrapper = new LambdaQueryWrapper<>();
            wrapper.lt(WebhookEvent::getCreatedAt, expiryDate);
            
            int deleted = webhookEventService.remove(wrapper);
            
            log.info("清理过期 Webhook 事件完成，删除数量：{}", deleted);
            
        } catch (Exception e) {
            log.error("清理过期 Webhook 事件失败", e);
        }
    }
}
