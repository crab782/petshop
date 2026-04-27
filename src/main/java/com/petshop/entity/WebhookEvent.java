package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("webhook_event")
public class WebhookEvent {

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    private String eventId;

    private Integer subscriptionId;

    private String eventType;

    private String eventVersion;

    private String eventData;

    private LocalDateTime eventTime;

    private String status;

    private Integer retryCount;

    private Integer maxRetries;

    private LocalDateTime nextRetryAt;

    private Integer responseCode;

    private String responseBody;

    private String errorMessage;

    private Integer processingTime;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
