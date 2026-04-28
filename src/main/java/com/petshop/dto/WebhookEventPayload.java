package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class WebhookEventPayload {
    private String eventId;
    private String eventType;
    private String eventVersion;
    private Object eventData;
    private LocalDateTime eventTime;
    private String subscriptionId;
}
