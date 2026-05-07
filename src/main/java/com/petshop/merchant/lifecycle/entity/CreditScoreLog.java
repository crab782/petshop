package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 信用评分日志实体
 * 
 * 用于记录商户信用评分的变更历史，包括变更前后分数、等级变化、触发事件等。
 * 便于追溯信用评分变化的原因和时间。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("credit_score_log")
public class CreditScoreLog implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商户 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 变更前分数
     */
    @TableField("previous_score")
    private Integer previousScore;

    /**
     * 变更后分数
     */
    @TableField("new_score")
    private Integer newScore;

    /**
     * 变更前等级
     */
    @TableField("previous_level")
    private String previousLevel;

    /**
     * 变更后等级
     */
    @TableField("new_level")
    private String newLevel;

    /**
     * 事件类型（如：系统计算、手动调整、履约完成、投诉增加等）
     */
    @TableField("event_type")
    private String eventType;

    /**
     * 事件描述
     */
    @TableField("event_description")
    private String eventDescription;

    /**
     * 分数变化值（正数增加，负数减少）
     */
    @TableField("score_change")
    private Integer scoreChange;

    /**
     * 创建时间
     */
    @TableField(value = "created_time", fill = FieldFill.INSERT)
    private LocalDateTime createdTime;
}
