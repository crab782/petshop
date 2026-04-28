package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Webhook 订阅 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Webhook 订阅 DTO")
public class WebhookSubscriptionDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "应用 ID")
    private Integer appId;

    @Schema(description = "事件类型")
    private String eventType;

    @Schema(description = "回调 URL")
    private String callbackUrl;

    @Schema(description = "是否启用")
    private Boolean enabled;

    @Schema(description = "重试次数")
    private Integer retryCount;

    @Schema(description = "超时时间（秒）")
    private Integer timeoutSeconds;

    @Schema(description = "最后触发时间")
    private LocalDateTime lastTriggeredAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
