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
 * 折扣活动实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("promotion_discount")
public class PromotionDiscount implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("activity_name")
    private String activityName;

    @TableField("discount_type")
    private Integer discountType;

    @TableField("discount_rate")
    private BigDecimal discountRate;

    @TableField("max_discount_amount")
    private BigDecimal maxDiscountAmount;

    @TableField("applicable_product_ids")
    private String applicableProductIds;

    @TableField("applicable_category_ids")
    private String applicableCategoryIds;

    @TableField("min_purchase_amount")
    private BigDecimal minPurchaseAmount;

    @TableField("total_limit")
    private Integer totalLimit;

    @TableField("used_count")
    private Integer usedCount;

    @TableField("per_user_limit")
    private Integer perUserLimit;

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
