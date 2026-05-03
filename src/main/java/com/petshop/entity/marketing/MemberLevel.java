package com.petshop.entity.marketing;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("marketing_member_level")
public class MemberLevel implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("level_name")
    private String levelName;

    @TableField("level_code")
    private String levelCode;

    @TableField("level_rank")
    private Integer levelRank;

    @TableField("level_icon")
    private String levelIcon;

    @TableField("level_badge")
    private String levelBadge;

    @TableField("upgrade_type")
    private String upgradeType;

    @TableField("upgrade_points")
    private Integer upgradePoints;

    @TableField("upgrade_amount")
    private BigDecimal upgradeAmount;

    @TableField("min_consumption")
    private BigDecimal minConsumption;

    @TableField("min_points")
    private BigDecimal minPoints;

    @TableField("sort")
    private Integer sort;

    @TableField("upgrade_orders")
    private Integer upgradeOrders;

    @TableField("upgrade_days")
    private Integer upgradeDays;

    @TableField("discount_rate")
    private BigDecimal discountRate;

    @TableField("points_rate")
    private BigDecimal pointsRate;

    @TableField("free_shipping")
    private Boolean freeShipping;

    @TableField("birthday_bonus")
    private BigDecimal birthdayBonus;

    @TableField("monthly_coupon")
    private Boolean monthlyCoupon;

    @TableField("monthly_coupon_amount")
    private BigDecimal monthlyCouponAmount;

    @TableField("exclusive_service")
    private Boolean exclusiveService;

    @TableField("priority_support")
    private Boolean prioritySupport;

    @TableField("level_benefits")
    private String levelBenefits;

    @TableField("description")
    private String description;

    @TableField("status")
    private String status;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Long createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;

    @TableField("deleted")
    @TableLogic
    private Boolean deleted;
}
