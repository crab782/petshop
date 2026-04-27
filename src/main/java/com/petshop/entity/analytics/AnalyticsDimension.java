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
@TableName("analytics_dimension")
public class AnalyticsDimension implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("dimension_name")
    private String dimensionName;

    @TableField("dimension_code")
    private String dimensionCode;

    @TableField("dimension_type")
    private String dimensionType;

    @TableField("business_domain")
    private String businessDomain;

    @TableField("data_source")
    private String dataSource;

    @TableField("field_name")
    private String fieldName;

    @TableField("field_type")
    private String fieldType;

    @TableField("date_format")
    private String dateFormat;

    @TableField("value_mapping")
    private String valueMapping;

    @TableField("description")
    private String description;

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
