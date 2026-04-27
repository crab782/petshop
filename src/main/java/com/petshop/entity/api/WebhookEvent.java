package com.petshop.entity.api;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * Webhook事件实体类
 * 用于记录Webhook事件发送记录
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("webhook_event")
@Schema(description = "Webhook事件")
public class WebhookEvent implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键ID")
    private Integer id;

    /**
     * 订阅ID
     */
    @TableField("subscription_id")
    @Schema(description = "订阅ID")
    private Integer subscriptionId;

    /**
     * 事件类型
     */
    @TableField("event_type")
    @Schema(description = "事件类型")
    private String eventType;

    /**
     * 事件数据（JSON）
     */
    @TableField("event_data")
    @Schema(description = "事件数据（JSON）")
    private String eventData;

    /**
     * 请求状态：pending-待发送，success-成功，failed-失败
     */
    @TableField("status")
    @Schema(description = "请求状态：pending-待发送，success-成功，failed-失败")
    private String status;

    /**
     * HTTP状态码
     */
    @TableField("http_status")
    @Schema(description = "HTTP状态码")
    private Integer httpStatus;

    /**
     * 响应内容
     */
    @TableField("response_body")
    @Schema(description = "响应内容")
    private String responseBody;

    /**
     * 重试次数
     */
    @TableField("retry_count")
    @Schema(description = "重试次数")
    private Integer retryCount;

    /**
     * 最大重试次数
     */
    @TableField("max_retries")
    @Schema(description = "最大重试次数")
    private Integer maxRetries;

    /**
     * 下次重试时间
     */
    @TableField("next_retry_at")
    @Schema(description = "下次重试时间")
    private LocalDateTime nextRetryAt;

    /**
     * 发送时间
     */
    @TableField("sent_at")
    @Schema(description = "发送时间")
    private LocalDateTime sentAt;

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
