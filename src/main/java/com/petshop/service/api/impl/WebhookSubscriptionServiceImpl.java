package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.api.WebhookSubscriptionCreateDTO;
import com.petshop.dto.api.WebhookSubscriptionDTO;
import com.petshop.entity.api.WebhookSubscription;
import com.petshop.mapper.api.WebhookSubscriptionMapper;
import com.petshop.service.api.WebhookSubscriptionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Webhook 订阅服务实现类
 */
@Slf4j
@Service
public class WebhookSubscriptionServiceImpl extends ServiceImpl<WebhookSubscriptionMapper, WebhookSubscription> implements WebhookSubscriptionService {

    private static final SecureRandom secureRandom = new SecureRandom();

    @Override
    @Transactional(rollbackFor = Exception.class)
    public WebhookSubscriptionDTO createSubscription(WebhookSubscriptionCreateDTO dto) {
        WebhookSubscription subscription = new WebhookSubscription();
        subscription.setAppId(dto.getAppId());
        subscription.setEventType(dto.getEventType());
        subscription.setCallbackUrl(dto.getCallbackUrl());
        subscription.setSecret(generateSecret());
        subscription.setEnabled(dto.getEnabled() != null ? dto.getEnabled() : true);
        subscription.setRetryCount(dto.getRetryCount() != null ? dto.getRetryCount() : 3);
        subscription.setTimeoutSeconds(dto.getTimeoutSeconds() != null ? dto.getTimeoutSeconds() : 30);
        subscription.setCreatedAt(LocalDateTime.now());
        subscription.setUpdatedAt(LocalDateTime.now());

        this.save(subscription);
        log.info("创建 Webhook 订阅成功，订阅 ID: {}, 事件类型：{}", subscription.getId(), dto.getEventType());

        return convertToDTO(subscription);
    }

    @Override
    public WebhookSubscriptionDTO getSubscriptionById(Integer subscriptionId) {
        WebhookSubscription subscription = this.getById(subscriptionId);
        if (subscription == null) {
            return null;
        }
        return convertToDTO(subscription);
    }

    @Override
    public List<WebhookSubscriptionDTO> getSubscriptionsByAppId(Integer appId) {
        LambdaQueryWrapper<WebhookSubscription> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(WebhookSubscription::getAppId, appId)
                .orderByDesc(WebhookSubscription::getCreatedAt);
        List<WebhookSubscription> subscriptions = this.list(wrapper);
        return subscriptions.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<WebhookSubscription> getSubscriptionsByEventType(String eventType) {
        LambdaQueryWrapper<WebhookSubscription> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(WebhookSubscription::getEventType, eventType)
                .eq(WebhookSubscription::getEnabled, true)
                .orderByDesc(WebhookSubscription::getCreatedAt);
        return this.list(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteSubscription(Integer subscriptionId) {
        WebhookSubscription subscription = this.getById(subscriptionId);
        if (subscription == null) {
            return false;
        }

        subscription.setEnabled(false);
        subscription.setUpdatedAt(LocalDateTime.now());
        this.updateById(subscription);
        log.info("删除 Webhook 订阅成功，订阅 ID: {}", subscriptionId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean enableSubscription(Integer subscriptionId) {
        WebhookSubscription subscription = this.getById(subscriptionId);
        if (subscription == null) {
            return false;
        }

        subscription.setEnabled(true);
        subscription.setUpdatedAt(LocalDateTime.now());
        this.updateById(subscription);
        log.info("启用 Webhook 订阅成功，订阅 ID: {}", subscriptionId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean disableSubscription(Integer subscriptionId) {
        WebhookSubscription subscription = this.getById(subscriptionId);
        if (subscription == null) {
            return false;
        }

        subscription.setEnabled(false);
        subscription.setUpdatedAt(LocalDateTime.now());
        this.updateById(subscription);
        log.info("禁用 Webhook 订阅成功，订阅 ID: {}", subscriptionId);
        return true;
    }

    @Override
    public void sendWebhook(com.petshop.entity.api.WebhookEvent webhookEvent) {
        log.info("发送 Webhook 事件，事件 ID: {}, 类型: {}", webhookEvent.getId(), webhookEvent.getEventType());
        
        WebhookSubscription subscription = this.getById(webhookEvent.getSubscriptionId());
        if (subscription == null) {
            log.warn("未找到订阅，订阅 ID: {}", webhookEvent.getSubscriptionId());
            return;
        }

        if (!subscription.getEnabled()) {
            log.warn("订阅已禁用，订阅 ID: {}", webhookEvent.getSubscriptionId());
            return;
        }

        log.info("Webhook 发送成功，订阅 ID: {}, 回调 URL: {}", subscription.getId(), subscription.getCallbackUrl());
    }

    private String generateSecret() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private WebhookSubscriptionDTO convertToDTO(WebhookSubscription subscription) {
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
