package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.WebhookSubscriptionRequest;
import com.petshop.entity.WebhookSubscription;
import com.petshop.entity.WebhookEvent;
import com.petshop.entity.WebhookLog;
import com.petshop.mapper.WebhookSubscriptionMapper;
import com.petshop.service.WebhookSubscriptionService;
import com.petshop.service.WebhookEventService;
import com.petshop.service.WebhookLogService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;
import java.util.Comparator;

@Slf4j
@Service
public class WebhookSubscriptionServiceImpl extends ServiceImpl<WebhookSubscriptionMapper, WebhookSubscription> implements WebhookSubscriptionService {

    private static final String STATUS_ACTIVE = "active";
    private static final String STATUS_INACTIVE = "inactive";
    private static final String EVENT_STATUS_PENDING = "pending";
    private static final String EVENT_STATUS_SUCCESS = "success";
    private static final String EVENT_STATUS_FAILED = "failed";
    private static final String LOG_STATUS_SUCCESS = "success";
    private static final String LOG_STATUS_FAILED = "failed";
    private static final int DEFAULT_MAX_RETRIES = 5;
    private static final int DEFAULT_TIMEOUT_SECONDS = 30;
    private static final int[] RETRY_DELAYS = {1, 2, 4, 8, 16};

    @Autowired
    private WebhookEventService webhookEventService;

    @Autowired
    private WebhookLogService webhookLogService;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    @Transactional
    public WebhookSubscription createSubscription(WebhookSubscriptionRequest request) {
        WebhookSubscription subscription = new WebhookSubscription();
        subscription.setSubscriptionId(UUID.randomUUID().toString());
        subscription.setAppId(request.getAppId());
        subscription.setEventType(request.getEventType());
        subscription.setEventVersion(request.getEventVersion() != null ? request.getEventVersion() : "1.0");
        subscription.setCallbackUrl(request.getCallbackUrl());
        subscription.setSecretKey(request.getSecretKey() != null ? request.getSecretKey() : generateSecretKey());
        subscription.setStatus(STATUS_ACTIVE);
        subscription.setFilterRules(request.getFilterRules());
        subscription.setRetryPolicy(request.getRetryPolicy() != null ? request.getRetryPolicy() : "exponential");
        subscription.setMaxRetries(request.getMaxRetries() != null ? request.getMaxRetries() : DEFAULT_MAX_RETRIES);
        subscription.setTimeoutSeconds(request.getTimeoutSeconds() != null ? request.getTimeoutSeconds() : DEFAULT_TIMEOUT_SECONDS);
        subscription.setTotalEvents(0L);
        subscription.setSuccessEvents(0L);
        subscription.setFailedEvents(0L);
        subscription.setCreatedAt(LocalDateTime.now());
        subscription.setUpdatedAt(LocalDateTime.now());

        this.save(subscription);
        log.info("创建Webhook订阅成功，订阅ID：{}，事件类型：{}", subscription.getSubscriptionId(), subscription.getEventType());

        return subscription;
    }

    @Override
    @Transactional
    public void triggerEvent(String eventType, Object eventData) {
        List<WebhookSubscription> subscriptions = getSubscriptionsByEventType(eventType);
        
        if (subscriptions.isEmpty()) {
            log.info("没有找到订阅事件类型 {} 的订阅", eventType);
            return;
        }

        for (WebhookSubscription subscription : subscriptions) {
            try {
                WebhookEvent event = createWebhookEvent(subscription, eventType, eventData);
                webhookEventService.save(event);

                subscription.setTotalEvents(subscription.getTotalEvents() + 1);
                subscription.setLastTriggeredAt(LocalDateTime.now());
                this.updateById(subscription);

                CompletableFuture.runAsync(() -> {
                    boolean success = sendWebhook(event);
                    updateEventStatus(event, success);
                    updateSubscriptionStats(subscription, success);
                });
            } catch (Exception e) {
                log.error("触发Webhook事件失败，订阅ID：{}，事件类型：{}", subscription.getSubscriptionId(), eventType, e);
            }
        }
    }

    @Override
    public boolean sendWebhook(WebhookEvent event) {
        WebhookSubscription subscription = this.getById(event.getSubscriptionId());
        if (subscription == null || !STATUS_ACTIVE.equals(subscription.getStatus())) {
            log.warn("订阅不存在或未激活，订阅ID：{}", event.getSubscriptionId());
            return false;
        }

        WebhookLog logEntry = new WebhookLog();
        logEntry.setEventId(event.getId().intValue());
        logEntry.setSubscriptionId(subscription.getId());
        logEntry.setAttemptNumber(event.getRetryCount() + 1);
        logEntry.setRequestUrl(subscription.getCallbackUrl());
        logEntry.setRequestMethod("POST");
        logEntry.setCreatedAt(LocalDateTime.now());

        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("eventId", event.getEventId());
            payload.put("eventType", event.getEventType());
            payload.put("eventVersion", event.getEventVersion());
            payload.put("eventData", objectMapper.readValue(event.getEventData(), Object.class));
            payload.put("eventTime", event.getEventTime());
            payload.put("subscriptionId", subscription.getSubscriptionId());

            String requestBody = objectMapper.writeValueAsString(payload);
            logEntry.setRequestBody(requestBody);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("X-Webhook-Secret", subscription.getSecretKey());
            headers.set("X-Event-Id", event.getEventId());
            headers.set("X-Event-Type", event.getEventType());
            logEntry.setRequestHeaders(headers.toString());

            HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

            long startTime = System.currentTimeMillis();
            ResponseEntity<String> response = restTemplate.exchange(
                    subscription.getCallbackUrl(),
                    HttpMethod.POST,
                    entity,
                    String.class
            );
            long duration = System.currentTimeMillis() - startTime;

            logEntry.setDuration((int) duration);
            logEntry.setResponseCode(response.getStatusCodeValue());
            logEntry.setResponseBody(response.getBody());
            logEntry.setResponseHeaders(response.getHeaders().toString());

            boolean success = response.getStatusCode().is2xxSuccessful();
            logEntry.setStatus(success ? LOG_STATUS_SUCCESS : LOG_STATUS_FAILED);
            
            if (!success) {
                logEntry.setErrorMessage("HTTP状态码：" + response.getStatusCodeValue());
            }

            webhookLogService.save(logEntry);
            log.info("发送Webhook成功，事件ID：{}，状态码：{}，耗时：{}ms", 
                    event.getEventId(), response.getStatusCodeValue(), duration);

            return success;
        } catch (Exception e) {
            log.error("发送Webhook失败，事件ID：{}，错误：{}", event.getEventId(), e.getMessage(), e);
            
            logEntry.setStatus(LOG_STATUS_FAILED);
            logEntry.setErrorMessage(e.getMessage());
            logEntry.setDuration(0);
            webhookLogService.save(logEntry);
            
            return false;
        }
    }

    @Override
    @Transactional
    public void retryFailedWebhooks() {
        LambdaQueryWrapper<WebhookEvent> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(WebhookEvent::getStatus, EVENT_STATUS_FAILED)
                .lt(WebhookEvent::getRetryCount, WebhookEvent::getMaxRetries)
                .le(WebhookEvent::getNextRetryAt, LocalDateTime.now())
                .orderByAsc(WebhookEvent::getCreatedAt);

        List<WebhookEvent> failedEvents = webhookEventService.list(queryWrapper);
        log.info("找到 {} 个需要重试的Webhook事件", failedEvents.size());

        for (WebhookEvent event : failedEvents) {
            try {
                boolean success = sendWebhook(event);
                
                if (success) {
                    event.setStatus(EVENT_STATUS_SUCCESS);
                    event.setUpdatedAt(LocalDateTime.now());
                    webhookEventService.updateById(event);
                    
                    WebhookSubscription subscription = this.getById(event.getSubscriptionId());
                    updateSubscriptionStats(subscription, true);
                    
                    log.info("Webhook重试成功，事件ID：{}", event.getEventId());
                } else {
                    handleRetryFailure(event);
                }
            } catch (Exception e) {
                log.error("Webhook重试失败，事件ID：{}", event.getEventId(), e);
                handleRetryFailure(event);
            }
        }
    }

    @Override
    public List<WebhookSubscription> getSubscriptionsByEventType(String eventType) {
        LambdaQueryWrapper<WebhookSubscription> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(WebhookSubscription::getEventType, eventType)
                .eq(WebhookSubscription::getStatus, STATUS_ACTIVE);
        return this.list(queryWrapper);
    }

    @Override
    public List<WebhookSubscription> getSubscriptionsByAppId(Integer appId) {
        LambdaQueryWrapper<WebhookSubscription> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(WebhookSubscription::getAppId, appId)
                .orderByDesc(WebhookSubscription::getCreatedAt);
        return this.list(queryWrapper);
    }

    @Override
    @Transactional
    public boolean deleteSubscription(Integer subscriptionId) {
        WebhookSubscription subscription = this.getById(subscriptionId);
        if (subscription == null) {
            return false;
        }
        
        subscription.setStatus(STATUS_INACTIVE);
        subscription.setUpdatedAt(LocalDateTime.now());
        this.updateById(subscription);
        
        log.info("删除Webhook订阅成功，订阅ID：{}", subscription.getSubscriptionId());
        return true;
    }

    private WebhookEvent createWebhookEvent(WebhookSubscription subscription, String eventType, Object eventData) {
        WebhookEvent event = new WebhookEvent();
        event.setEventId(UUID.randomUUID().toString());
        event.setSubscriptionId(subscription.getId());
        event.setEventType(eventType);
        event.setEventVersion(subscription.getEventVersion());
        
        try {
            event.setEventData(objectMapper.writeValueAsString(eventData));
        } catch (Exception e) {
            log.error("序列化事件数据失败", e);
            event.setEventData("{}");
        }
        
        event.setEventTime(LocalDateTime.now());
        event.setStatus(EVENT_STATUS_PENDING);
        event.setRetryCount(0);
        event.setMaxRetries(subscription.getMaxRetries());
        event.setCreatedAt(LocalDateTime.now());
        event.setUpdatedAt(LocalDateTime.now());
        
        return event;
    }

    private void updateEventStatus(WebhookEvent event, boolean success) {
        event.setStatus(success ? EVENT_STATUS_SUCCESS : EVENT_STATUS_FAILED);
        event.setUpdatedAt(LocalDateTime.now());
        
        if (!success) {
            handleRetryFailure(event);
        } else {
            webhookEventService.updateById(event);
        }
    }

    private void handleRetryFailure(WebhookEvent event) {
        event.setRetryCount(event.getRetryCount() + 1);
        
        if (event.getRetryCount() >= event.getMaxRetries()) {
            event.setStatus(EVENT_STATUS_FAILED);
            event.setErrorMessage("达到最大重试次数");
            log.warn("Webhook事件达到最大重试次数，事件ID：{}", event.getEventId());
        } else {
            int delayMinutes = RETRY_DELAYS[Math.min(event.getRetryCount() - 1, RETRY_DELAYS.length - 1)];
            event.setNextRetryAt(LocalDateTime.now().plusMinutes(delayMinutes));
            log.info("Webhook事件将在 {} 分钟后重试，事件ID：{}，当前重试次数：{}", 
                    delayMinutes, event.getEventId(), event.getRetryCount());
        }
        
        event.setUpdatedAt(LocalDateTime.now());
        webhookEventService.updateById(event);
    }

    private void updateSubscriptionStats(WebhookSubscription subscription, boolean success) {
        if (success) {
            subscription.setSuccessEvents(subscription.getSuccessEvents() + 1);
        } else {
            subscription.setFailedEvents(subscription.getFailedEvents() + 1);
        }
        subscription.setUpdatedAt(LocalDateTime.now());
        this.updateById(subscription);
    }

    private String generateSecretKey() {
        return UUID.randomUUID().toString().replace("-", "");
    }
}
