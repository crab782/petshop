package com.petshop.entity.promotion;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 活动叠加规则实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("promotion_stack_rule")
public class PromotionStackRule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("rule_name")
    private String ruleName;

    @TableField("priority")
    private Integer priority;

    @TableField("applicable_promotions")
    private String applicablePromotions;

    @TableField("stack_type")
    private Integer stackType;

    @TableField("stack_rules")
    private String stackRules;

    @TableField("max_stack_count")
    private Integer maxStackCount;

    @TableField("calculation_order")
    private String calculationOrder;

    @TableField("status")
    private Integer status;

    @TableField("description")
    private String description;

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
