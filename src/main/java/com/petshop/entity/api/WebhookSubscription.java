package com.petshop.entity.api;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * Webhook订阅实体类
 * 用于管理Webhook事件订阅
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("webhook_subscription")
@Schema(description = "Webhook订阅")
public class WebhookSubscription implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键ID")
    private Integer id;

    /**
     * 应用ID
     */
    @TableField("app_id")
    @Schema(description = "应用ID")
    private Integer appId;

    /**
     * 事件类型
     */
    @TableField("event_type")
    @Schema(description = "事件类型")
    private String eventType;

    /**
     * 回调URL
     */
    @TableField("callback_url")
    @Schema(description = "回调URL")
    private String callbackUrl;

    /**
     * 密钥（用于签名验证）
     */
    @TableField("secret")
    @Schema(description = "密钥（用于签名验证）")
    private String secret;

    /**
     * 是否启用
     */
    @TableField("enabled")
    @Schema(description = "是否启用")
    private Boolean enabled;

    /**
     * 重试次数
     */
    @TableField("retry_count")
    @Schema(description = "重试次数")
    private Integer retryCount;

    /**
     * 超时时间（秒）
     */
    @TableField("timeout_seconds")
    @Schema(description = "超时时间（秒）")
    private Integer timeoutSeconds;

    /**
     * 最后触发时间
     */
    @TableField("last_triggered_at")
    @Schema(description = "最后触发时间")
    private LocalDateTime lastTriggeredAt;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
