package com.petshop.service.api.impl;

import com.petshop.service.api.WebhookSubscriptionService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.api.WebhookSubscriptionCreateDTO;
import com.petshop.dto.api.WebhookSubscriptionDTO;
import com.petshop.entity.api.WebhookSubscription;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class WebhookSubscriptionServiceImpl extends ServiceImpl<BaseMapper<WebhookSubscription>, WebhookSubscription> implements WebhookSubscriptionService {

    public WebhookSubscriptionServiceImpl() { super(); }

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