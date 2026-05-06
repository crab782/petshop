package com.petshop.service.impl.api;

import com.petshop.entity.WebhookEvent;
import com.petshop.service.impl.WebhookEventServiceImpl;


import com.petshop.service.WebhookEventService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WebhookEventServiceImpl implements WebhookEventService {

    @Override
    public WebhookEvent createEvent(Integer subscriptionId, String eventType, String eventData) {
        return null;
    }

    @Override
    public WebhookEvent getEventById(Integer eventId) {
        return null;
    }

    @Override
    public List<WebhookEvent> getEventsBySubscriptionId(Integer subscriptionId, Integer limit) {
        return List.of();
    }

    @Override
    public List<WebhookEvent> getFailedEvents(Integer limit) {
        return List.of();
    }

    @Override
    public boolean updateEventStatus(Integer eventId, String status, Integer httpStatus, String responseBody) {
        return false;
    }

    @Override
    public boolean incrementRetryCount(Integer eventId) {
        return false;
    }
}
