package com.petshop.service.impl;

import com.petshop.entity.WebhookEvent;
import com.petshop.entity.WebhookSubscription;
import com.petshop.service.impl.WebhookSubscriptionServiceImpl;


import com.petshop.dto.WebhookSubscriptionRequest;
import com.petshop.service.WebhookSubscriptionService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WebhookSubscriptionServiceImpl implements WebhookSubscriptionService {

    @Override
    public WebhookSubscription createSubscription(WebhookSubscriptionRequest request) {
        return null;
    }

    @Override
    public void triggerEvent(String eventType, Object eventData) {
        // TODO: implement
    }

    @Override
    public boolean sendWebhook(WebhookEvent event) {
        return false;
    }

    @Override
    public void retryFailedWebhooks() {
        // TODO: implement
    }

    @Override
    public List<WebhookSubscription> getSubscriptionsByEventType(String eventType) {
        return List.of();
    }

    @Override
    public List<WebhookSubscription> getSubscriptionsByAppId(Integer appId) {
        return List.of();
    }

    @Override
    public boolean deleteSubscription(Integer subscriptionId) {
        return false;
    }
}
