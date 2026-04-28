package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.api.WebhookEvent;
import com.petshop.mapper.api.WebhookEventMapper;
import com.petshop.service.api.WebhookEventService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Webhook 事件服务实现类
 */
@Slf4j
@Service
public class WebhookEventServiceImpl extends ServiceImpl<WebhookEventMapper, WebhookEvent> implements WebhookEventService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public WebhookEvent createEvent(Integer subscriptionId, String eventType, String eventData) {
        WebhookEvent event = new WebhookEvent();
        event.setSubscriptionId(subscriptionId);
        event.setEventType(eventType);
        event.setEventData(eventData);
        event.setStatus("pending");
        event.setRetryCount(0);
        event.setMaxRetries(5);
        event.setCreatedAt(LocalDateTime.now());
        event.setUpdatedAt(LocalDateTime.now());

        this.save(event);
        log.info("创建 Webhook 事件成功，事件 ID: {}, 事件类型：{}", event.getId(), eventType);
        return event;
    }

    @Override
    public WebhookEvent getEventById(Integer eventId) {
        return this.getById(eventId);
    }

    @Override
    public List<WebhookEvent> getEventsBySubscriptionId(Integer subscriptionId, Integer limit) {
        LambdaQueryWrapper<WebhookEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(WebhookEvent::getSubscriptionId, subscriptionId)
                .orderByDesc(WebhookEvent::getCreatedAt);
        if (limit != null && limit > 0) {
            wrapper.last("LIMIT " + limit);
        }
        return this.list(wrapper);
    }

    @Override
    public List<WebhookEvent> getFailedEvents(Integer limit) {
        LambdaQueryWrapper<WebhookEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(WebhookEvent::getStatus, "failed")
                .lt(WebhookEvent::getRetryCount, WebhookEvent::getMaxRetries)
                .and(w -> w.isNull(WebhookEvent::getNextRetryAt)
                        .or().le(WebhookEvent::getNextRetryAt, LocalDateTime.now()))
                .orderByAsc(WebhookEvent::getCreatedAt);
        if (limit != null && limit > 0) {
            wrapper.last("LIMIT " + limit);
        }
        return this.list(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateEventStatus(Integer eventId, String status, Integer httpStatus, String responseBody) {
        WebhookEvent event = this.getById(eventId);
        if (event == null) {
            return false;
        }

        event.setStatus(status);
        event.setHttpStatus(httpStatus);
        event.setResponseBody(responseBody);
        if ("success".equals(status)) {
            event.setSentAt(LocalDateTime.now());
        }
        event.setUpdatedAt(LocalDateTime.now());

        this.updateById(event);
        log.info("更新 Webhook 事件状态成功，事件 ID: {}, 状态：{}", eventId, status);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean incrementRetryCount(Integer eventId) {
        WebhookEvent event = this.getById(eventId);
        if (event == null) {
            return false;
        }

        event.setRetryCount(event.getRetryCount() + 1);
        
        if (event.getRetryCount() >= event.getMaxRetries()) {
            event.setStatus("failed");
            log.warn("Webhook 事件达到最大重试次数，事件 ID: {}", eventId);
        } else {
            int delayMinutes = (int) Math.pow(2, event.getRetryCount() - 1);
            event.setNextRetryAt(LocalDateTime.now().plusMinutes(delayMinutes));
            log.info("Webhook 事件将在 {} 分钟后重试，事件 ID: {}", delayMinutes, eventId);
        }
        
        event.setUpdatedAt(LocalDateTime.now());
        this.updateById(event);
        return true;
    }
}
