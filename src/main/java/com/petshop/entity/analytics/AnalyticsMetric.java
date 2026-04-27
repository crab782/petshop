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
@TableName("analytics_metric")
public class AnalyticsMetric implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("metric_name")
    private String metricName;

    @TableField("metric_code")
    private String metricCode;

    @TableField("metric_type")
    private String metricType;

    @TableField("business_domain")
    private String businessDomain;

    @TableField("calculation_type")
    private String calculationType;

    @TableField("calculation_formula")
    private String calculationFormula;

    @TableField("unit")
    private String unit;

    @TableField("decimal_places")
    private Integer decimalPlaces;

    @TableField("description")
    private String description;

    @TableField("data_source")
    private String dataSource;

    @TableField("field_name")
    private String fieldName;

    @TableField("aggregation_type")
    private String aggregationType;

    @TableField("is_builtin")
    private Boolean isBuiltin;

    @TableField("is_active")
    private Boolean isActive;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
