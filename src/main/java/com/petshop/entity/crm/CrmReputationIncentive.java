package com.petshop.entity.crm;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_reputation_incentive")
public class CrmReputationIncentive implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("name")
    private String name;

    @TableField("description")
    private String description;

    @TableField("type")
    private String type;

    @TableField("min_rating")
    private Integer minRating = 4;

    @TableField("min_comment_length")
    private Integer minCommentLength = 20;

    @TableField("incentive_type")
    private String incentiveType;

    @TableField("incentive_amount")
    private BigDecimal incentiveAmount = BigDecimal.ZERO;

    @TableField("incentive_points")
    private Integer incentivePoints = 0;

    @TableField("incentive_coupon_id")
    private Integer incentiveCouponId;

    @TableField("max_daily_count")
    private Integer maxDailyCount = 100;

    @TableField("used_daily_count")
    private Integer usedDailyCount = 0;

    @TableField("max_total_count")
    private Integer maxTotalCount = 0;

    @TableField("used_total_count")
    private Integer usedTotalCount = 0;

    @TableField("start_date")
    private LocalDateTime startDate;

    @TableField("end_date")
    private LocalDateTime endDate;

    @TableField("status")
    private String status = "active";

    @TableField("auto_approve")
    private Boolean autoApprove = true;

    @TableField("applicable_merchants")
    private String applicableMerchants;

    @TableField("applicable_services")
    private String applicableServices;

    @TableField("created_by")
    private Integer createdBy;

    @TableField("updated_by")
    private Integer updatedBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private String statusName;

    @TableField(exist = false)
    private String typeName;

    @TableField(exist = false)
    private String incentiveTypeName;
}
