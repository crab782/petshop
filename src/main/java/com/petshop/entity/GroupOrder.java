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
@TableName("platform_group_order")
public class GroupOrder implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("group_buying_id")
    private Integer groupBuyingId;

    @TableField("group_id")
    private String groupId;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("order_no")
    private String orderNo;

    @TableField("order_type")
    private String orderType;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("product_id")
    private Integer productId;

    @TableField("quantity")
    private Integer quantity;

    @TableField("group_price")
    private BigDecimal groupPrice;

    @TableField("total_price")
    private BigDecimal totalPrice;

    @TableField("total_amount")
    private BigDecimal totalAmount;

    @TableField("is_leader")
    private Boolean isLeader;

    @TableField("group_status")
    private String groupStatus;

    @TableField("group_start_time")
    private LocalDateTime groupStartTime;

    @TableField("group_end_time")
    private LocalDateTime groupEndTime;

    @TableField("group_success_time")
    private LocalDateTime groupSuccessTime;

    @TableField("payment_status")
    private String paymentStatus;

    @TableField("payment_time")
    private LocalDateTime paymentTime;

    @TableField("refund_time")
    private LocalDateTime refundTime;

    @TableField("refund_reason")
    private String refundReason;

    @TableField("status")
    private String status;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
