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
@TableName("analytics_chart_configs")
public class AnalyticsChartConfig implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("chart_name")
    private String chartName;

    @TableField("chart_code")
    private String chartCode;

    @TableField("chart_type")
    private String chartType;

    @TableField("category")
    private String category;

    @TableField("description")
    private String description;

    @TableField("data_source")
    private String dataSource;

    @TableField("query_config")
    private String queryConfig;

    @TableField("chart_config")
    private String chartConfig;

    @TableField("drill_down_config")
    private String drillDownConfig;

    @TableField("link_charts")
    private String linkCharts;

    @TableField("refresh_interval")
    private Integer refreshInterval;

    @TableField("cache_enabled")
    private Boolean cacheEnabled;

    @TableField("cache_ttl")
    private Integer cacheTtl;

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

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
