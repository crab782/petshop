package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_coupon_instance")
public class CrmCouponInstance implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("coupon_id")
    private Integer couponId;

    @TableField("user_id")
    private Integer userId;

    @TableField("coupon_code")
    private String couponCode;

    @TableField("status")
    private String status = "unused";

    @TableField("valid_from")
    private LocalDate validFrom;

    @TableField("valid_to")
    private LocalDate validTo;

    @TableField("used_at")
    private LocalDateTime usedAt;

    @TableField("used_order_id")
    private Integer usedOrderId;

    @TableField("obtained_from")
    private String obtainedFrom;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private CrmCoupon coupon;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private ProductOrder order;
}
