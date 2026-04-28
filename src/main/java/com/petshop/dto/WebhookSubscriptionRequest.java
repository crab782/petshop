package com.petshop.dto;

import lombok.Data;

@Data
public class WebhookSubscriptionRequest {
    private Integer appId;
    private String eventType;
    private String eventVersion;
    private String callbackUrl;
    private String secretKey;
    private String filterRules;
    private String retryPolicy;
    private Integer maxRetries;
    private Integer timeoutSeconds;
}
