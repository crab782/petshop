package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Webhook 订阅创建请求
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Webhook 订阅创建请求")
public class WebhookSubscriptionCreateDTO {

    @NotNull(message = "应用 ID 不能为空")
    @Schema(description = "应用 ID", required = true)
    private Integer appId;

    @NotBlank(message = "事件类型不能为空")
    @Schema(description = "事件类型", required = true)
    private String eventType;

    @NotBlank(message = "回调 URL 不能为空")
    @Pattern(regexp = "^https?://.*$", message = "回调 URL 必须是有效的 HTTP 或 HTTPS URL")
    @Schema(description = "回调 URL", required = true)
    private String callbackUrl;

    @Schema(description = "是否启用", defaultValue = "true")
    private Boolean enabled;

    @Schema(description = "重试次数", defaultValue = "3")
    private Integer retryCount;

    @Schema(description = "超时时间（秒）", defaultValue = "30")
    private Integer timeoutSeconds;
}
