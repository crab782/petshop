package com.petshop.entity.category;

import com.baomidou.mybatisplus.annotation.*;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName(value = "category_access_rule", autoResultMap = true)
public class CategoryAccessRule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("category_type")
    private String categoryType;

    @TableField("category_id")
    private Integer categoryId;

    @TableField("rule_type")
    private String ruleType;

    @TableField("rule_name")
    private String ruleName;

    @TableField("rule_description")
    private String ruleDescription;

    @TableField(value = "required_materials", typeHandler = JacksonTypeHandler.class)
    private List<String> requiredMaterials;

    @TableField("is_mandatory")
    private Integer isMandatory;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField("status")
    private String status;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
