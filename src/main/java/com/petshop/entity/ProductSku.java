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
@TableName("product_sku")
public class ProductSku implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("product_id")
    private Integer productId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("sku_code")
    private String skuCode;

    @TableField("specs")
    private String specs;

    @TableField("spec_text")
    private String specText;

    @TableField("price")
    private BigDecimal price;

    @TableField("original_price")
    private BigDecimal originalPrice;

    @TableField("cost_price")
    private BigDecimal costPrice;

    @TableField("stock")
    private Integer stock;

    @TableField("low_stock_threshold")
    private Integer lowStockThreshold = 10;

    @TableField("image")
    private String image;

    @TableField("barcode")
    private String barcode;

    @TableField("status")
    private String status = "enabled";

    @TableField("sort_order")
    private Integer sortOrder = 0;

    @TableField("sales_count")
    private Integer salesCount = 0;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
