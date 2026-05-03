package com.petshop.event;

import com.petshop.entity.api.WebhookEvent;
import com.petshop.service.api.WebhookEventService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

/**
 * Webhook 重试服务
 * 使用指数退避策略重试失败的 Webhook
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WebhookRetryService {

    private final WebhookEventService webhookEventService;
    private final WebhookPushService webhookPushService;

    private static final int MAX_RETRIES = 5;
    private static final long BASE_DELAY_MS = 1000;

    /**
     * 异步重试 Webhook（带重试机制）
     *
     * @param event Webhook 事件
     */
    @Async("webhookExecutor")
    @Retryable(
            value = Exception.class,
            maxAttempts = MAX_RETRIES,
            backoff = @Backoff(delay = BASE_DELAY_MS, multiplier = 2, maxDelay = 60000)
    )
    public void retryWithBackoff(WebhookEvent event) {
        log.info("重试 Webhook 事件（指数退避），事件 ID: {}, 当前重试次数：{}", 
                event.getId(), event.getRetryCount());
        
        boolean success = webhookPushService.pushSync(event);
        
        if (!success) {
            throw new RuntimeException("Webhook 推送失败");
        }
    }

    /**
     * 手动重试指定事件
     *
     * @param eventId 事件 ID
     * @return 重试是否成功
     */
    public boolean manualRetry(Integer eventId) {
        WebhookEvent event = webhookEventService.getEventById(eventId);
        
        if (event == null) {
            log.warn("事件不存在，事件 ID: {}", eventId);
            return false;
        }

        if ("success".equals(event.getStatus())) {
            log.warn("事件已成功，无需重试，事件 ID: {}", eventId);
            return true;
        }

        event.setRetryCount(0);
        
        return webhookPushService.pushSync(event);
    }

    /**
     * 计算下次重试时间（指数退避）
     *
     * @param retryCount 当前重试次数
     * @return 下次重试时间
     */
    public LocalDateTime calculateNextRetryTime(int retryCount) {
        long delayMs = BASE_DELAY_MS * (long) Math.pow(2, retryCount);
        delayMs = Math.min(delayMs, 60000);
        
        return LocalDateTime.now().plusNanos(delayMs * 1000000);
    }

    /**
     * 判断是否还可以重试
     *
     * @param event Webhook 事件
     * @return 可以重试返回 true
     */
    public boolean canRetry(WebhookEvent event) {
        if (event == null) {
            return false;
        }

        if ("success".equals(event.getStatus())) {
            return false;
        }

        return event.getRetryCount() < event.getMaxRetries();
    }
}
