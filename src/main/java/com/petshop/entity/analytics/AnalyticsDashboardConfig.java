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
@TableName("analytics_dashboard_configs")
public class AnalyticsDashboardConfig implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("dashboard_name")
    private String dashboardName;

    @TableField("dashboard_code")
    private String dashboardCode;

    @TableField("dashboard_type")
    private String dashboardType;

    @TableField("description")
    private String description;

    @TableField("layout_config")
    private String layoutConfig;

    @TableField("chart_configs")
    private String chartConfigs;

    @TableField("filter_config")
    private String filterConfig;

    @TableField("refresh_interval")
    private Integer refreshInterval;

    @TableField("auto_refresh")
    private Boolean autoRefresh;

    @TableField("is_public")
    private Boolean isPublic;

    @TableField("is_default")
    private Boolean isDefault;

    @TableField("is_builtin")
    private Boolean isBuiltin;

    @TableField("status")
    private String status;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField("created_by")
    private Long createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
