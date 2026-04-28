package com.petshop.controller.api;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.WebhookSubscriptionRequest;
import com.petshop.entity.WebhookSubscription;
import com.petshop.entity.WebhookEvent;
import com.petshop.service.WebhookSubscriptionService;
import com.petshop.service.WebhookEventService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/webhooks")
public class WebhookController {

    @Autowired
    private WebhookSubscriptionService webhookSubscriptionService;

    @Autowired
    private WebhookEventService webhookEventService;

    @PostMapping("/subscriptions")
    public ResponseEntity<ApiResponse<WebhookSubscription>> createSubscription(
            @RequestBody WebhookSubscriptionRequest request) {
        try {
            WebhookSubscription subscription = webhookSubscriptionService.createSubscription(request);
            return ResponseEntity.ok(ApiResponse.success("创建Webhook订阅成功", subscription));
        } catch (Exception e) {
            log.error("创建Webhook订阅失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
    }

    @GetMapping("/subscriptions")
    public ResponseEntity<ApiResponse<List<WebhookSubscription>>> getSubscriptions(
            @RequestParam(required = false) Integer appId,
            @RequestParam(required = false) String eventType,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "20") Integer size) {
        try {
            List<WebhookSubscription> subscriptions;
            
            if (appId != null) {
                subscriptions = webhookSubscriptionService.getSubscriptionsByAppId(appId);
            } else if (eventType != null) {
                subscriptions = webhookSubscriptionService.getSubscriptionsByEventType(eventType);
            } else {
                LambdaQueryWrapper<WebhookSubscription> queryWrapper = new LambdaQueryWrapper<>();
                queryWrapper.orderByDesc(WebhookSubscription::getCreatedAt);
                
                Page<WebhookSubscription> pageObj = new Page<>(page, size);
                Page<WebhookSubscription> result = webhookSubscriptionService.page(pageObj, queryWrapper);
                subscriptions = result.getRecords();
            }
            
            return ResponseEntity.ok(ApiResponse.success(subscriptions));
        } catch (Exception e) {
            log.error("获取Webhook订阅列表失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取失败：" + e.getMessage()));
        }
    }

    @GetMapping("/subscriptions/{id}")
    public ResponseEntity<ApiResponse<WebhookSubscription>> getSubscriptionById(@PathVariable Integer id) {
        WebhookSubscription subscription = webhookSubscriptionService.getById(id);
        if (subscription == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "Webhook订阅不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(subscription));
    }

    @DeleteMapping("/subscriptions/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteSubscription(@PathVariable Integer id) {
        try {
            boolean result = webhookSubscriptionService.deleteSubscription(id);
            if (result) {
                return ResponseEntity.ok(ApiResponse.success("删除Webhook订阅成功", true));
            } else {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "Webhook订阅不存在"));
            }
        } catch (Exception e) {
            log.error("删除Webhook订阅失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));
        }
    }

    @GetMapping("/events")
    public ResponseEntity<ApiResponse<List<WebhookEvent>>> getEvents(
            @RequestParam(required = false) Integer subscriptionId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "20") Integer size) {
        try {
            LambdaQueryWrapper<WebhookEvent> queryWrapper = new LambdaQueryWrapper<>();
            
            if (subscriptionId != null) {
                queryWrapper.eq(WebhookEvent::getSubscriptionId, subscriptionId);
            }
            if (status != null) {
                queryWrapper.eq(WebhookEvent::getStatus, status);
            }
            
            queryWrapper.orderByDesc(WebhookEvent::getCreatedAt);
            
            Page<WebhookEvent> pageObj = new Page<>(page, size);
            Page<WebhookEvent> result = webhookEventService.page(pageObj, queryWrapper);
            
            return ResponseEntity.ok(ApiResponse.success(result.getRecords()));
        } catch (Exception e) {
            log.error("获取Webhook事件列表失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取失败：" + e.getMessage()));
        }
    }

    @GetMapping("/events/{id}")
    public ResponseEntity<ApiResponse<WebhookEvent>> getEventById(@PathVariable Long id) {
        WebhookEvent event = webhookEventService.getById(id);
        if (event == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "Webhook事件不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(event));
    }

    @PostMapping("/events/{id}/retry")
    public ResponseEntity<ApiResponse<Boolean>> retryEvent(@PathVariable Long id) {
        try {
            WebhookEvent event = webhookEventService.getById(id);
            if (event == null) {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "Webhook事件不存在"));
            }

            boolean success = webhookSubscriptionService.sendWebhook(event);
            
            if (success) {
                event.setStatus("success");
                event.setUpdatedAt(java.time.LocalDateTime.now());
                webhookEventService.updateById(event);
                
                return ResponseEntity.ok(ApiResponse.success("Webhook重试成功", true));
            } else {
                return ResponseEntity.status(500)
                        .body(ApiResponse.error(500, "Webhook重试失败"));
            }
        } catch (Exception e) {
            log.error("Webhook重试失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "重试失败：" + e.getMessage()));
        }
    }

    @PostMapping("/retry-failed")
    public ResponseEntity<ApiResponse<Boolean>> retryFailedWebhooks() {
        try {
            webhookSubscriptionService.retryFailedWebhooks();
            return ResponseEntity.ok(ApiResponse.success("重试失败的Webhook成功", true));
        } catch (Exception e) {
            log.error("重试失败的Webhook失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "重试失败：" + e.getMessage()));
        }
    }

    @PostMapping("/trigger")
    public ResponseEntity<ApiResponse<Boolean>> triggerEvent(
            @RequestParam String eventType,
            @RequestBody Object eventData) {
        try {
            webhookSubscriptionService.triggerEvent(eventType, eventData);
            return ResponseEntity.ok(ApiResponse.success("触发Webhook事件成功", true));
        } catch (Exception e) {
            log.error("触发Webhook事件失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "触发失败：" + e.getMessage()));
        }
    }
}
