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
@TableName("analytics_report_fields")
public class AnalyticsReportField implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("report_id")
    private Long reportId;

    @TableField("field_name")
    private String fieldName;

    @TableField("field_label")
    private String fieldLabel;

    @TableField("field_type")
    private String fieldType;

    @TableField("data_type")
    private String dataType;

    @TableField("format_pattern")
    private String formatPattern;

    @TableField("aggregation_type")
    private String aggregationType;

    @TableField("is_dimension")
    private Boolean isDimension;

    @TableField("is_metric")
    private Boolean isMetric;

    @TableField("is_required")
    private Boolean isRequired;

    @TableField("is_sortable")
    private Boolean isSortable;

    @TableField("is_filterable")
    private Boolean isFilterable;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
