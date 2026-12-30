package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.api.WebhookSubscriptionCreateDTO;
import com.petshop.dto.api.WebhookSubscriptionDTO;
import com.petshop.entity.api.WebhookSubscription;
import com.petshop.mapper.api.WebhookSubscriptionMapper;
import com.petshop.service.api.WebhookSubscriptionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class WebhookSubscriptionServiceImpl extends ServiceImpl<WebhookSubscriptionMapper, WebhookSubscription> implements WebhookSubscriptionService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public WebhookSubscriptionDTO createSubscription(WebhookSubscriptionCreateDTO dto) {
        WebhookSubscription subscription = new WebhookSubscription();
        subscription.setAppId(dto.getAppId());
        subscription.setEventType(dto.getEventType());
        subscription.setCallbackUrl(dto.getCallbackUrl());
        subscription.setSecret("whsec_" + UUID.randomUUID().toString().replace("-", ""));
        subscription.setEnabled(dto.getEnabled() != null ? dto.getEnabled() : true);
        subscription.setRetryCount(dto.getRetryCount() != null ? dto.getRetryCount() : 3);
        subscription.setTimeoutSeconds(dto.getTimeoutSeconds() != null ? dto.getTimeoutSeconds() : 30);
        subscription.setCreatedAt(LocalDateTime.now());
        subscription.setUpdatedAt(LocalDateTime.now());
        baseMapper.insert(subscription);
        return toDTO(subscription);
    }

    @Override
    public WebhookSubscriptionDTO getSubscriptionById(Integer subscriptionId) {
        WebhookSubscription subscription = baseMapper.selectById(subscriptionId);
        return subscription == null ? null : toDTO(subscription);
    }

    @Override
    public List<WebhookSubscriptionDTO> getSubscriptionsByAppId(Integer appId) {
        LambdaQueryWrapper<WebhookSubscription> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(WebhookSubscription::getAppId, appId).orderByDesc(WebhookSubscription::getCreatedAt);
        return baseMapper.selectList(wrapper).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<WebhookSubscription> getSubscriptionsByEventType(String eventType) {
        LambdaQueryWrapper<WebhookSubscription> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(WebhookSubscription::getEventType, eventType)
                .eq(WebhookSubscription::getEnabled, true);
        return baseMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteSubscription(Integer subscriptionId) {
        return baseMapper.deleteById(subscriptionId) > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean enableSubscription(Integer subscriptionId) {
        return updateEnabled(subscriptionId, true);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean disableSubscription(Integer subscriptionId) {
        return updateEnabled(subscriptionId, false);
    }

    private boolean updateEnabled(Integer subscriptionId, boolean enabled) {
        WebhookSubscription subscription = baseMapper.selectById(subscriptionId);
        if (subscription == null) {
            return false;
        }
        subscription.setEnabled(enabled);
        subscription.setUpdatedAt(LocalDateTime.now());
        return baseMapper.updateById(subscription) > 0;
    }

    private WebhookSubscriptionDTO toDTO(WebhookSubscription subscription) {
        WebhookSubscriptionDTO dto = new WebhookSubscriptionDTO();
        dto.setId(subscription.getId());
        dto.setAppId(subscription.getAppId());
        dto.setEventType(subscription.getEventType());
        dto.setCallbackUrl(subscription.getCallbackUrl());
        dto.setEnabled(subscription.getEnabled());
        dto.setRetryCount(subscription.getRetryCount());
        dto.setTimeoutSeconds(subscription.getTimeoutSeconds());
        dto.setLastTriggeredAt(subscription.getLastTriggeredAt());
        dto.setCreatedAt(subscription.getCreatedAt());
        dto.setUpdatedAt(subscription.getUpdatedAt());
        return dto;
    }
}
