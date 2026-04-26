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
@TableName("platform_flash_sale")
public class FlashSale implements Serializable {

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

    @TableField("flash_price")
    private BigDecimal flashPrice;

    @TableField("original_price")
    private BigDecimal originalPrice;

    @TableField("discount_rate")
    private BigDecimal discountRate;

    @TableField("total_quantity")
    private Integer totalQuantity;

    @TableField("limit_per_user")
    private Integer limitPerUser;

    @TableField("min_level")
    private String minLevel;

    @TableField("activity_status")
    private String activityStatus;

    @TableField("start_time")
    private LocalDateTime startTime;

    @TableField("end_time")
    private LocalDateTime endTime;

    @TableField("purchase_start_time")
    private LocalDateTime purchaseStartTime;

    @TableField("purchase_end_time")
    private LocalDateTime purchaseEndTime;

    @TableField("sold_quantity")
    private Integer soldQuantity;

    @TableField("total_participants")
    private Integer totalParticipants;

    @TableField("total_sales")
    private BigDecimal totalSales;

    @TableField("sort")
    private Integer sort;

    @TableField("banner_image")
    private String bannerImage;

    @TableField("activity_description")
    private String activityDescription;

    @TableField("purchase_rules")
    private String purchaseRules;

    @TableField("refund_policy")
    private String refundPolicy;

    @TableField("anti_bot")
    private Boolean antiBot;

    @TableField("captcha_required")
    private Boolean captchaRequired;

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Integer createdBy;

    @TableField(value = "updated_by", fill = FieldFill.INSERT_UPDATE)
    private Integer updatedBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
