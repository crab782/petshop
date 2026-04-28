package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * API 密钥创建请求
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "API 密钥创建请求")
public class ApiKeyCreateRequestDTO {

    @NotNull(message = "应用 ID 不能为空")
    @Schema(description = "应用 ID", required = true)
    private Integer appId;

    @NotBlank(message = "密钥名称不能为空")
    @Schema(description = "密钥名称", required = true)
    private String keyName;

    @Schema(description = "IP 白名单（JSON 数组）")
    private String ipWhitelist;

    @Schema(description = "每日调用限制")
    private Integer dailyLimit;

    @Schema(description = "每分钟调用限制")
    private Integer rateLimit;

    @Schema(description = "过期时间")
    private java.time.LocalDateTime expiresAt;

    @Schema(description = "备注")
    private String remark;
}
