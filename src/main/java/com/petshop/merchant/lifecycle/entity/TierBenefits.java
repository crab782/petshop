package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 分层权益实体
 * 
 * 定义每个分层等级对应的权益配置
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("tier_benefits")
public class TierBenefits implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 分层等级（BRONZE/SILVER/GOLD/PLATINUM/DIAMOND）
     */
    @TableField("tier_level")
    private String tierLevel;

    /**
     * 权益名称
     */
    @TableField("benefit_name")
    private String benefitName;

    /**
     * 权益类型（TRAFFIC_BOOST/COMMISSION_DISCOUNT/PRIORITY_SUPPORT/ACTIVITY_PRIORITY 等）
     */
    @TableField("benefit_type")
    private String benefitType;

    /**
     * 权益描述
     */
    @TableField("benefit_description")
    private String benefitDescription;

    /**
     * 权益值（根据类型不同含义不同，如流量倾斜比例、佣金折扣等）
     */
    @TableField("benefit_value")
    private String benefitValue;

    /**
     * 是否启用
     */
    @TableField("is_active")
    private Boolean isActive;

    /**
     * 排序顺序
     */
    @TableField("sort_order")
    private Integer sortOrder;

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
