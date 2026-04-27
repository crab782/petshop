package com.petshop.entity.market;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("saas_integration")
public class SaasIntegration {

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("provider_id")
    private Long providerId;

    @TableField("integration_name")
    private String integrationName;

    @TableField("integration_type")
    private String integrationType;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("shop_id")
    private Long shopId;

    @TableField("app_id")
    private String appId;

    @TableField("app_secret")
    private String appSecret;

    @TableField("access_token")
    private String accessToken;

    @TableField("token_expire_time")
    private LocalDateTime tokenExpireTime;

    @TableField("refresh_token")
    private String refreshToken;

    @TableField("api_version")
    private String apiVersion;

    @TableField("sync_status")
    private String syncStatus;

    @TableField("last_sync_time")
    private LocalDateTime lastSyncTime;

    @TableField("sync_frequency")
    private Integer syncFrequency;

    @TableField("config_json")
    private String configJson;

    @TableField("status")
    private String status;

    @TableField("monthly_fee")
    private BigDecimal monthlyFee;

    @TableField("usage_count")
    private Integer usageCount;

    @TableField("created_at")
    private LocalDateTime createdAt;

    @TableField("updated_at")
    private LocalDateTime updatedAt;
}
