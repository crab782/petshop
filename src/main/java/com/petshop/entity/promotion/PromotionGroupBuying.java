package com.petshop.entity.promotion;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 拼团活动实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("promotion_group_buying")
public class PromotionGroupBuying implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("activity_name")
    private String activityName;

    @TableField("product_id")
    private Integer productId;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("group_size")
    private Integer groupSize;

    @TableField("group_price")
    private BigDecimal groupPrice;

    @TableField("original_price")
    private BigDecimal originalPrice;

    @TableField("max_groups")
    private Integer maxGroups;

    @TableField("created_groups")
    private Integer createdGroups;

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

    @TableField("start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @TableField("end_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @TableField("status")
    private Integer status;

    @TableField("description")
    private String description;

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
