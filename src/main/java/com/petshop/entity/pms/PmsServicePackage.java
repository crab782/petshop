package com.petshop.entity.pms;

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
@TableName("pms_service_package")
public class PmsServicePackage implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("name")
    private String name;

    @TableField("description")
    private String description;

    @TableField("type")
    private String type;

    @TableField("original_price")
    private BigDecimal originalPrice;

    @TableField("package_price")
    private BigDecimal packagePrice;

    @TableField("discount_rate")
    private BigDecimal discountRate;

    @TableField("validity_period")
    private Integer validityPeriod;

    @TableField("purchase_limit")
    private Integer purchaseLimit;

    @TableField("status")
    private Integer status;

    @TableField("sales_count")
    private Integer salesCount;

    @TableField("icon")
    private String icon;

    @TableField("images")
    private String images;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
