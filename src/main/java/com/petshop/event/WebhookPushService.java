package com.petshop.event;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.api.WebhookEvent;
import com.petshop.entity.api.WebhookSubscription;
import com.petshop.service.api.WebhookEventService;
import com.petshop.service.api.WebhookSubscriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Webhook 推送服务
 * 异步推送 Webhook 事件
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WebhookPushService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final WebhookEventService webhookEventService;
    private final WebhookSubscriptionService webhookSubscriptionService;

    private static final int DEFAULT_TIMEOUT_SECONDS = 30;

    /**
     * 异步推送 Webhook
     *
     * @param event Webhook 事件
     */
    @Async("webhookExecutor")
    public void pushAsync(WebhookEvent event) {
        log.info("异步推送 Webhook 事件，事件 ID: {}", event.getId());
        
        try {
            WebhookSubscription subscription = webhookSubscriptionService.getById(event.getSubscriptionId());
            
            if (subscription == null || !subscription.getEnabled()) {
                log.warn("订阅不存在或已禁用，订阅 ID: {}", event.getSubscriptionId());
                return;
            }

            boolean success = sendWebhook(event, subscription);
            
            if (success) {
                webhookEventService.updateEventStatus(event.getId(), "success", 200, "推送成功");
            } else {
                webhookEventService.incrementRetryCount(event.getId());
            }
            
        } catch (Exception e) {
            log.error("异步推送 Webhook 失败，事件 ID: {}", event.getId(), e);
            try {
                webhookEventService.incrementRetryCount(event.getId());
            } catch (Exception ex) {
                log.error("更新重试次数失败", ex);
            }
        }
    }

    /**
     * 同步推送 Webhook
     *
     * @param event Webhook 事件
     * @return 推送是否成功
     */
    public boolean pushSync(WebhookEvent event) {
        log.info("同步推送 Webhook 事件，事件 ID: {}", event.getId());
        
        try {
            WebhookSubscription subscription = webhookSubscriptionService.getById(event.getSubscriptionId());
            
            if (subscription == null || !subscription.getEnabled()) {
                log.warn("订阅不存在或已禁用，订阅 ID: {}", event.getSubscriptionId());
                return false;
            }

            return sendWebhook(event, subscription);
            
        } catch (Exception e) {
            log.error("同步推送 Webhook 失败，事件 ID: {}", event.getId(), e);
            return false;
        }
    }

    private boolean sendWebhook(WebhookEvent event, WebhookSubscription subscription) {
        try {
            Map<String, Object> payload = buildPayload(event, subscription);
            String requestBody = objectMapper.writeValueAsString(payload);

            HttpHeaders headers = buildHeaders(subscription, requestBody);
            HttpEntity<String> httpEntity = new HttpEntity<>(requestBody, headers);

            int timeout = subscription.getTimeoutSeconds() != null ? subscription.getTimeoutSeconds() : DEFAULT_TIMEOUT_SECONDS;

            long startTime = System.currentTimeMillis();
            ResponseEntity<String> response = restTemplate.exchange(
                    subscription.getCallbackUrl(),
                    HttpMethod.POST,
                    httpEntity,
                    String.class
            );
            long duration = System.currentTimeMillis() - startTime;

            log.info("Webhook 推送成功，事件 ID: {}, 状态码：{}, 耗时：{}ms", 
                    event.getId(), response.getStatusCodeValue(), duration);

            return response.getStatusCode().is2xxSuccessful();
            
        } catch (Exception e) {
            log.error("Webhook 推送失败，事件 ID: {}, 错误：{}", event.getId(), e.getMessage());
            return false;
        }
    }

    private Map<String, Object> buildPayload(WebhookEvent event, WebhookSubscription subscription) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("eventId", event.getId());
        payload.put("eventType", event.getEventType());
        payload.put("eventData", parseEventData(event.getEventData()));
        payload.put("eventTime", event.getCreatedAt());
        payload.put("subscriptionId", subscription.getSubscriptionId());
        payload.put("timestamp", System.currentTimeMillis());
        return payload;
    }

    private Object parseEventData(String eventData) {
        try {
            return objectMapper.readValue(eventData, Object.class);
        } catch (Exception e) {
            return eventData;
        }
    }

    private HttpHeaders buildHeaders(WebhookSubscription subscription, String requestBody) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-Webhook-Secret", subscription.getSecret());
        headers.set("X-Webhook-Signature", generateSignature(subscription.getSecret(), requestBody));
        headers.set("User-Agent", "Petshop-Webhook/1.0");
        return headers;
    }

    private String generateSignature(String secret, String requestBody) {
        try {
            javax.crypto.Mac sha256_HMAC = javax.crypto.Mac.getInstance("HmacSHA256");
            javax.crypto.spec.SecretKeySpec secret_key = new javax.crypto.spec.SecretKeySpec(
                    secret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HmacSHA256");
            sha256_HMAC.init(secret_key);
            byte[] hash = sha256_HMAC.doFinal(requestBody.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            return java.util.Base64.getEncoder().encodeToString(hash);
        } catch (Exception e) {
            log.error("生成签名失败", e);
            return "";
        }
    }
}
