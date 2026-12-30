package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商户信用实体
 * 
 * 用于存储商户的信用评分信息，包括各项指标得分、信用等级、手动调整记录等。
 * 支持定时自动计算和手动调整信用分数。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_credit")
public class MerchantCredit implements Serializable {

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
     * 信用总分（0-100）
     */
    @TableField("credit_score")
    private Integer creditScore;

    /**
     * 信用等级（EXCELLENT-优秀、GOOD-良好、AVERAGE-一般、POOR-较差、BAD-差）
     */
    @TableField("credit_level")
    private String creditLevel;

    /**
     * 履约率得分（权重 30%）
     */
    @TableField("completion_rate")
    private BigDecimal completionRate;

    /**
     * 投诉率得分（权重 25%）
     */
    @TableField("complaint_rate")
    private BigDecimal complaintRate;

    /**
     * 服务质量得分（权重 25%）
     */
    @TableField("service_quality_score")
    private BigDecimal serviceQualityScore;

    /**
     * 合规经营得分（权重 20%）
     */
    @TableField("compliance_score")
    private BigDecimal complianceScore;

    /**
     * 上次计算时间
     */
    @TableField("last_calculation_time")
    private LocalDateTime lastCalculationTime;

    /**
     * 手动调整分数
     */
    @TableField("manual_adjust_score")
    private Integer manualAdjustScore;

    /**
     * 调整原因
     */
    @TableField("adjust_reason")
    private String adjustReason;

    /**
     * 调整时间
     */
    @TableField("adjust_time")
    private LocalDateTime adjustTime;

    /**
     * 调整人 ID
     */
    @TableField("adjust_by")
    private Long adjustBy;

    /**
     * 信用额度
     */
    @TableField("credit_amount")
    private BigDecimal creditAmount;

    /**
     * 已用额度
     */
    @TableField("used_amount")
    private BigDecimal usedAmount;

    /**
     * 可用额度
     */
    @TableField("available_amount")
    private BigDecimal availableAmount;

    /**
     * 信用状态
     */
    @TableField("status")
    private String status;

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
