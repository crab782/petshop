package com.petshop.entity.category;

import com.baomidou.mybatisplus.annotation.*;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName(value = "category_attribute", autoResultMap = true)
public class CategoryAttribute implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("category_type")
    private String categoryType;

    @TableField("category_id")
    private Integer categoryId;

    @TableField("attribute_name")
    private String attributeName;

    @TableField("attribute_type")
    private String attributeType;

    @TableField(value = "attribute_values", typeHandler = JacksonTypeHandler.class)
    private List<String> attributeValues;

    @TableField("default_value")
    private String defaultValue;

    @TableField("is_required")
    private Integer isRequired;

    @TableField("is_searchable")
    private Integer isSearchable;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField("status")
    private String status;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
