package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_coupon")
public class CrmCoupon implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("coupon_name")
    private String couponName;

    @TableField("coupon_type")
    private String couponType;

    @TableField("coupon_code")
    private String couponCode;

    @TableField("discount_type")
    private String discountType;

    @TableField("discount_value")
    private BigDecimal discountValue;

    @TableField("min_purchase")
    private BigDecimal minPurchase;

    @TableField("max_discount")
    private BigDecimal maxDiscount;

    @TableField("valid_from")
    private LocalDate validFrom;

    @TableField("valid_to")
    private LocalDate validTo;

    @TableField("total_quantity")
    private Integer totalQuantity;

    @TableField("issued_quantity")
    private Integer issuedQuantity;

    @TableField("used_quantity")
    private Integer usedQuantity;

    @TableField("per_user_limit")
    private Integer perUserLimit;

    @TableField("applicable_services")
    private String applicableServices;

    @TableField("applicable_products")
    private String applicableProducts;

    @TableField("applicable_merchants")
    private String applicableMerchants;

    @TableField("description")
    private String description;

    @TableField("status")
    private String status = "active";

    @TableField("created_by")
    private Integer createdBy;

    public CrmCoupon setCreatedBy(Integer createdBy) { this.createdBy = createdBy; return this; }
    public Integer getCreatedBy() { return createdBy; }

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private Admin creator;
}
