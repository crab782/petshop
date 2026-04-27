package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("webhook_subscription")
public class WebhookSubscription {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String subscriptionId;

    private Integer appId;

    private String eventType;

    private String eventVersion;

    private String callbackUrl;

    private String secretKey;

    private String status;

    private String filterRules;

    private String retryPolicy;

    private Integer maxRetries;

    private Integer timeoutSeconds;

    private Long totalEvents;

    private Long successEvents;

    private Long failedEvents;

    private LocalDateTime lastTriggeredAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
