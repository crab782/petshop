package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * API 密钥 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "API 密钥 DTO")
public class ApiKeyDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "应用 ID")
    private Integer appId;

    @Schema(description = "API 密钥（Access Key）")
    private String accessKey;

    @Schema(description = "密钥名称")
    private String keyName;

    @Schema(description = "密钥状态：active-启用，inactive-禁用，expired-已过期")
    private String status;

    @Schema(description = "过期时间")
    private java.time.LocalDateTime expiresAt;

    @Schema(description = "最后使用时间")
    private java.time.LocalDateTime lastUsedAt;

    @Schema(description = "IP 白名单（JSON 数组）")
    private String ipWhitelist;

    @Schema(description = "每日调用限制")
    private Integer dailyLimit;

    @Schema(description = "每分钟调用限制")
    private Integer rateLimit;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "创建时间")
    private java.time.LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private java.time.LocalDateTime updatedAt;

    @Schema(description = "原始密钥（仅创建/轮换时返回）")
    private String secretKey;
}
