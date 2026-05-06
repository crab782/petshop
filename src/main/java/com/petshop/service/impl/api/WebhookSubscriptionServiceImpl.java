package com.petshop.service.impl.api;

import com.petshop.entity.WebhookSubscription;
import com.petshop.service.impl.WebhookSubscriptionServiceImpl;


import com.petshop.dto.api.WebhookSubscriptionCreateDTO;
import com.petshop.dto.api.WebhookSubscriptionDTO;
import com.petshop.service.WebhookSubscriptionService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WebhookSubscriptionServiceImpl implements WebhookSubscriptionService {

    @Override
    public WebhookSubscriptionDTO createSubscription(WebhookSubscriptionCreateDTO dto) {
        return null;
    }

    @Override
    public WebhookSubscriptionDTO getSubscriptionById(Integer subscriptionId) {
        return null;
    }

    @Override
    public List<WebhookSubscriptionDTO> getSubscriptionsByAppId(Integer appId) {
        return List.of();
    }

    @Override
    public List<WebhookSubscription> getSubscriptionsByEventType(String eventType) {
        return List.of();
    }

    @Override
    public boolean deleteSubscription(Integer subscriptionId) {
        return false;
    }

    @Override
    public boolean enableSubscription(Integer subscriptionId) {
        return false;
    }

    @Override
    public boolean disableSubscription(Integer subscriptionId) {
        return false;
    }
}
