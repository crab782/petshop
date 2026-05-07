package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 信用评分规则实体
 * 
 * 用于配置信用评分的规则，包括指标、权重、加分/扣分规则等。
 * 支持多种规则类型和触发条件。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("credit_score_rule")
public class CreditScoreRule implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 规则名称
     */
    @TableField("rule_name")
    private String ruleName;

    /**
     * 规则类型（positive-正面规则，negative-负面规则）
     */
    @TableField("rule_type")
    private String ruleType;

    /**
     * 指标名称
     */
    @TableField("indicator")
    private String indicator;

    /**
     * 权重（百分比）
     */
    @TableField("weight")
    private Integer weight;

    /**
     * 分数变化值（正数加分，负数扣分）
     */
    @TableField("score_change")
    private Integer scoreChange;

    /**
     * 触发条件（JSON格式）
     */
    @TableField("trigger_condition")
    private String triggerCondition;

    /**
     * 规则描述
     */
    @TableField("description")
    private String description;

    /**
     * 是否启用（1-启用，0-禁用）
     */
    @TableField("is_active")
    private Boolean isActive;

    /**
     * 创建时间
     */
    @TableField(value = "created_time", fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    /**
     * 更新时间
     */
    @TableField(value = "updated_time", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;
}
