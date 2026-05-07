package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 分层变更日志实体
 * 
 * 记录商户分层变更的历史记录，包括变更类型、原因、变更时的 GMV 和信用分数等
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("tier_change_log")
public class TierChangeLog implements Serializable {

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
     * 变更前分层等级
     */
    @TableField("previous_tier")
    private String previousTier;

    /**
     * 变更后分层等级
     */
    @TableField("new_tier")
    private String newTier;

    /**
     * 变更类型（UPGRADE-升级、DOWNGRADE-降级、MANUAL_ADJUST-手动调整、INITIAL-初始）
     */
    @TableField("change_type")
    private String changeType;

    /**
     * 变更原因
     */
    @TableField("change_reason")
    private String changeReason;

    /**
     * 变更时 GMV
     */
    @TableField("gmv_at_change")
    private BigDecimal gmvAtChange;

    /**
     * 变更时信用分数
     */
    @TableField("credit_score_at_change")
    private Integer creditScoreAtChange;

    /**
     * 创建时间
     */
    @TableField(value = "created_time", fill = FieldFill.INSERT)
    private LocalDateTime createdTime;
}
