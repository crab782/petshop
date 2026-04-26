package com.petshop.entity.orderhub;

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
@TableName("order_item")
public class OrderItem implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("order_id")
    private Integer orderId;

    @TableField("order_type")
    private String orderType;

    @TableField("product_id")
    private Integer productId;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("item_name")
    private String itemName;

    @TableField("item_image")
    private String itemImage;

    @TableField("unit_price")
    private BigDecimal unitPrice;

    @TableField("quantity")
    private Integer quantity;

    @TableField("subtotal")
    private BigDecimal subtotal;

    @TableField("discount_amount")
    private BigDecimal discountAmount;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("sku_code")
    private String skuCode;

    @TableField("specification")
    private String specification;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
