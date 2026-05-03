package com.petshop.entity.marketing;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 优惠券模板实体类
 * 用于创建和管理优惠券模板，支持批量生成优惠券
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("marketing_coupon_template")
public class CouponTemplate implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("template_name")
    private String templateName;

    @TableField("template_code")
    private String templateCode;

    @TableField("coupon_type")
    private String couponType;

    @TableField("discount_type")
    private String discountType;

    @TableField("discount_value")
    private BigDecimal discountValue;

    @TableField("min_order_amount")
    private BigDecimal minOrderAmount;

    @TableField("max_discount_amount")
    private BigDecimal maxDiscountAmount;

    @TableField("total_quantity")
    private Integer totalQuantity;

    @TableField("issued_quantity")
    private Integer issuedQuantity;

    @TableField("used_quantity")
    private Integer usedQuantity;

    @TableField("per_limit")
    private Integer perLimit;

    @TableField("valid_type")
    private Integer validType;

    @TableField("valid_days")
    private Integer validDays;

    @TableField("valid_start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime validStartTime;

    @TableField("valid_end_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime validEndTime;

    @TableField("apply_scope")
    private String applyScope;

    @TableField("apply_merchant_ids")
    private String applyMerchantIds;

    @TableField("apply_category_ids")
    private String applyCategoryIds;

    @TableField("apply_product_ids")
    private String applyProductIds;

    @TableField("apply_service_ids")
    private String applyServiceIds;

    @TableField("user_level_limit")
    private String userLevelLimit;

    @TableField("new_user_only")
    private Boolean newUserOnly;

    @TableField("first_order_only")
    private Boolean firstOrderOnly;

    @TableField("stackable")
    private Boolean stackable;

    @TableField("priority")
    private Integer priority;

    @TableField("status")
    private String status;

    @TableField("description")
    private String description;

    @TableField("remark")
    private String remark;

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
