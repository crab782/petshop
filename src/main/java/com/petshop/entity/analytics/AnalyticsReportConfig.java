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
@TableName("analytics_report_config")
public class AnalyticsReportConfig implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("report_name")
    private String reportName;

    @TableField("report_code")
    private String reportCode;

    @TableField("report_type")
    private String reportType;

    @TableField("business_domain")
    private String businessDomain;

    @TableField("description")
    private String description;

    @TableField("dimensions")
    private String dimensions;

    @TableField("metrics")
    private String metrics;

    @TableField("filters")
    private String filters;

    @TableField("chart_type")
    private String chartType;

    @TableField("chart_config")
    private String chartConfig;

    @TableField("data_source")
    private String dataSource;

    @TableField("sql_template")
    private String sqlTemplate;

    @TableField("cache_enabled")
    private Boolean cacheEnabled;

    @TableField("cache_ttl")
    private Integer cacheTtl;

    @TableField("refresh_interval")
    private Integer refreshInterval;

    @TableField("is_public")
    private Boolean isPublic;

    @TableField("is_builtin")
    private Boolean isBuiltin;

    @TableField("status")
    private String status;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField("created_by")
    private Long createdBy;

    @TableField("creator_name")
    private String creatorName;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField("view_count")
    private Integer viewCount;

    @TableField("remark")
    private String remark;
}
