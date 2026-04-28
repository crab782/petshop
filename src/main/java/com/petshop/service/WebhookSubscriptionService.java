package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.WebhookSubscriptionRequest;
import com.petshop.entity.WebhookSubscription;
import com.petshop.entity.WebhookEvent;

import java.util.List;

public interface WebhookSubscriptionService extends IService<WebhookSubscription> {
    
    WebhookSubscription createSubscription(WebhookSubscriptionRequest request);
    
    void triggerEvent(String eventType, Object eventData);
    
    boolean sendWebhook(WebhookEvent event);
    
    void retryFailedWebhooks();
    
    List<WebhookSubscription> getSubscriptionsByEventType(String eventType);
    
    List<WebhookSubscription> getSubscriptionsByAppId(Integer appId);
    
    boolean deleteSubscription(Integer subscriptionId);
}
