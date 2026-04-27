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
@TableName("marketing_user_member")
public class UserMember implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("member_no")
    private String memberNo;

    @TableField("level_id")
    private Long levelId;

    @TableField("level_name")
    private String levelName;

    @TableField("level_rank")
    private Integer levelRank;

    @TableField("total_points")
    private Integer totalPoints;

    @TableField("available_points")
    private Integer availablePoints;

    @TableField("used_points")
    private Integer usedPoints;

    @TableField("expired_points")
    private Integer expiredPoints;

    @TableField("frozen_points")
    private Integer frozenPoints;

    @TableField("total_amount")
    private BigDecimal totalAmount;

    @TableField("total_orders")
    private Integer totalOrders;

    @TableField("total_paid_amount")
    private BigDecimal totalPaidAmount;

    @TableField("growth_value")
    private Integer growthValue;

    @TableField("next_level_growth")
    private Integer nextLevelGrowth;

    @TableField("member_source")
    private String memberSource;

    @TableField("register_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime registerTime;

    @TableField("upgrade_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime upgradeTime;

    @TableField("expire_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime expireTime;

    @TableField("last_active_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime lastActiveTime;

    @TableField("last_order_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime lastOrderTime;

    @TableField("status")
    private String status;

    @TableField("auto_renew")
    private Boolean autoRenew;

    @TableField("renewal_remind")
    private Boolean renewalRemind;

    @TableField("benefits_used")
    private String benefitsUsed;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
