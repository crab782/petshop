package com.petshop.entity;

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
@TableName("platform_group_buying")
public class GroupBuying implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("activity_name")
    private String activityName;

    @TableField("activity_type")
    private String activityType;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("product_id")
    private Integer productId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("group_size")
    private Integer groupSize;

    @TableField("min_participants")
    private Integer minParticipants;

    @TableField("max_participants")
    private Integer maxParticipants;

    @TableField("current_participants")
    private Integer currentParticipants;

    @TableField("group_price")
    private BigDecimal groupPrice;

    @TableField("original_price")
    private BigDecimal originalPrice;

    @TableField("discount_rate")
    private BigDecimal discountRate;

    @TableField("max_groups")
    private Integer maxGroups;

    @TableField("max_join_per_user")
    private Integer maxJoinPerUser;

    @TableField("virtual_groups")
    private Integer virtualGroups;

    @TableField("auto_join")
    private Boolean autoJoin;

    @TableField("auto_refund")
    private Boolean autoRefund;

    @TableField("refund_time")
    private Integer refundTime;

    @TableField("share_title")
    private String shareTitle;

    @TableField("share_description")
    private String shareDescription;

    @TableField("share_image")
    private String shareImage;

    @TableField("status")
    private String status;

    @TableField("start_time")
    private LocalDateTime startTime;

    @TableField("end_time")
    private LocalDateTime endTime;

    @TableField("auto_start")
    private Boolean autoStart;

    @TableField("total_participants")
    private Integer totalParticipants;

    @TableField("total_groups")
    private Integer totalGroups;

    @TableField("total_sales")
    private BigDecimal totalSales;

    @TableField("success_rate")
    private BigDecimal successRate;

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Integer createdBy;

    @TableField(value = "updated_by", fill = FieldFill.INSERT_UPDATE)
    private Integer updatedBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
