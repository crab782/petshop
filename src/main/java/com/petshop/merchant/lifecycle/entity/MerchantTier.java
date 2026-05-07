package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商户分层实体
 * 
 * 记录商户的分层等级、GMV、佣金率、权益配置等信息
 * 分层等级包括：BRONZE(青铜)、SILVER(白银)、GOLD(黄金)、PLATINUM(白金)、DIAMOND(钻石)
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_tier_info")
public class MerchantTier implements Serializable {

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
     * 分层等级（BRONZE/SILVER/GOLD/PLATINUM/DIAMOND）
     */
    @TableField("tier_level")
    private String tierLevel;

    /**
     * 月 GMV（成交总额）
     */
    @TableField("monthly_gmv")
    private BigDecimal monthlyGmv;

    /**
     * 分层开始时间
     */
    @TableField("tier_start_time")
    private LocalDateTime tierStartTime;

    /**
     * 分层结束时间
     */
    @TableField("tier_end_time")
    private LocalDateTime tierEndTime;

    /**
     * 升级条件（JSON 格式）
     */
    @TableField("upgrade_condition")
    private String upgradeCondition;

    /**
     * 降级条件（JSON 格式）
     */
    @TableField("downgrade_condition")
    private String downgradeCondition;

    /**
     * 流量倾斜比例（百分比，如 50 表示 50%）
     */
    @TableField("traffic_boost")
    private Integer trafficBoost;

    /**
     * 佣金比例（百分比，如 5.00 表示 5%）
     */
    @TableField("commission_rate")
    private BigDecimal commissionRate;

    /**
     * 权益配置（JSON 格式）
     */
    @TableField("benefits_config")
    private String benefitsConfig;

    /**
     * 是否自动升级
     */
    @TableField("auto_upgrade")
    private Boolean autoUpgrade;

    /**
     * 是否自动降级
     */
    @TableField("auto_downgrade")
    private Boolean autoDowngrade;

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
