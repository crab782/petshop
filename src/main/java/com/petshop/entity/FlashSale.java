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
@TableName("flash_sale")
public class FlashSale implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("activity_name")
    private String activityName;

    @TableField("product_id")
    private Long productId;

    @TableField("merchant_id")
    private Long merchantId;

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

    @TableField("status")
    private String status;

    @TableField("start_time")
    private LocalDateTime startTime;

    @TableField("end_time")
    private LocalDateTime endTime;

    @TableField("description")
    private String description;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
