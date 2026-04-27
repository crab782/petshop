package com.petshop.entity.analytics;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("analytics_data_source")
public class AnalyticsDataSource implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("source_name")
    private String sourceName;

    @TableField("source_code")
    private String sourceCode;

    @TableField("source_type")
    private String sourceType;

    @TableField("connection_config")
    private String connectionConfig;

    @TableField("table_name")
    private String tableName;

    @TableField("query_fields")
    private String queryFields;

    @TableField("description")
    private String description;

    @TableField("is_active")
    private Boolean isActive;

    @TableField("sync_enabled")
    private Boolean syncEnabled;

    @TableField("sync_interval")
    private Integer syncInterval;

    @TableField("last_sync_time")
    private LocalDateTime lastSyncTime;

    @TableField("sync_status")
    private String syncStatus;

    @TableField("created_by")
    private Long createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
