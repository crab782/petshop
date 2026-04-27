package com.petshop.entity.api;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * API密钥实体类
 * 用于管理API访问密钥
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("api_key")
@Schema(description = "API密钥")
public class ApiKey implements Serializable {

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
     * API密钥（Access Key）
     */
    @TableField("access_key")
    @Schema(description = "API密钥（Access Key）")
    private String accessKey;

    /**
     * 密钥（Secret Key）
     */
    @TableField("secret_key")
    @Schema(description = "密钥（Secret Key）")
    private String secretKey;

    /**
     * 密钥名称
     */
    @TableField("key_name")
    @Schema(description = "密钥名称")
    private String keyName;

    /**
     * 密钥状态：active-启用，inactive-禁用，expired-已过期
     */
    @TableField("status")
    @Schema(description = "密钥状态：active-启用，inactive-禁用，expired-已过期")
    private String status;

    /**
     * 过期时间
     */
    @TableField("expires_at")
    @Schema(description = "过期时间")
    private LocalDateTime expiresAt;

    /**
     * 最后使用时间
     */
    @TableField("last_used_at")
    @Schema(description = "最后使用时间")
    private LocalDateTime lastUsedAt;

    /**
     * IP白名单（JSON数组）
     */
    @TableField("ip_whitelist")
    @Schema(description = "IP白名单（JSON数组）")
    private String ipWhitelist;

    /**
     * 每日调用限制
     */
    @TableField("daily_limit")
    @Schema(description = "每日调用限制")
    private Integer dailyLimit;

    /**
     * 每分钟调用限制
     */
    @TableField("rate_limit")
    @Schema(description = "每分钟调用限制")
    private Integer rateLimit;

    /**
     * 备注
     */
    @TableField("remark")
    @Schema(description = "备注")
    private String remark;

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
