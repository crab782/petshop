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
 * 秒杀活动实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("promotion_flash_sale")
public class PromotionFlashSale implements Serializable {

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

    @TableField("flash_price")
    private BigDecimal flashPrice;

    @TableField("original_price")
    private BigDecimal originalPrice;

    @TableField("total_quantity")
    private Integer totalQuantity;

    @TableField("sold_quantity")
    private Integer soldQuantity;

    @TableField("limit_per_user")
    private Integer limitPerUser;

    @TableField("start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @TableField("end_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @TableField("purchase_start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime purchaseStartTime;

    @TableField("purchase_end_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime purchaseEndTime;

    @TableField("status")
    private Integer status;

    @TableField("anti_bot_enabled")
    private Boolean antiBotEnabled;

    @TableField("captcha_required")
    private Boolean captchaRequired;

    @TableField("description")
    private String description;

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
