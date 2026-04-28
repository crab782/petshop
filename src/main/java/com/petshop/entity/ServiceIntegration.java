package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("service_integration")
public class ServiceIntegration implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("integration_name")
    private String integrationName;

    @TableField("integration_code")
    private String integrationCode;

    @TableField("integration_type")
    private String integrationType;

    @TableField("provider_id")
    private Long providerId;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("shop_id")
    private Long shopId;

    @TableField("config_json")
    private String configJson;

    @TableField("sync_config")
    private String syncConfig;

    @TableField("mapping_rules")
    private String mappingRules;

    @TableField("status")
    private Integer status;

    @TableField("last_sync_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime lastSyncAt;

    @TableField("sync_count")
    private Integer syncCount;

    @TableField("error_count")
    private Integer errorCount;

    @TableField("last_error")
    private String lastError;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
