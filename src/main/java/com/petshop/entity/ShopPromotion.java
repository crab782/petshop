package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 店铺优惠活动表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_promotion")
public class ShopPromotion implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("promotion_name")
    private String promotionName;

    @TableField("promotion_type")
    private String promotionType;

    @TableField("discount_value")
    private BigDecimal discountValue;

    @TableField("min_purchase_amount")
    private BigDecimal minPurchaseAmount;

    @TableField("max_discount_amount")
    private BigDecimal maxDiscountAmount;

    @TableField("start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @TableField("end_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @TableField("applicable_services")
    private String applicableServices;

    @TableField("applicable_products")
    private String applicableProducts;

    @TableField("usage_limit")
    private Integer usageLimit;

    @TableField("used_count")
    private Integer usedCount;

    @TableField("status")
    private String status;

    @TableField("description")
    private String description;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
