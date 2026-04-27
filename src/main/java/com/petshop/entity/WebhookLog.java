package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("webhook_log")
public class WebhookLog {

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    private Integer eventId;

    private Integer subscriptionId;

    private Integer attemptNumber;

    private String requestUrl;

    private String requestMethod;

    private String requestHeaders;

    private String requestBody;

    private Integer responseCode;

    private String responseHeaders;

    private String responseBody;

    private Integer duration;

    private String status;

    private String errorMessage;

    private String ipAddress;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
