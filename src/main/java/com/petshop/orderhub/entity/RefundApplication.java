package com.petshop.orderhub.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 退款申请实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("refund_application")
public class RefundApplication implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("order_id")
    private Integer orderId;

    @TableField("user_id")
    private Integer userId;

    @TableField("refund_type")
    private String refundType;

    @TableField("refund_amount")
    private BigDecimal refundAmount;

    @TableField("reason")
    private String reason;

    @TableField("evidence")
    private String evidence;

    @TableField("status")
    private String status;

    @TableField("review_result")
    private String reviewResult;

    @TableField("reviewer_id")
    private Integer reviewerId;

    @TableField("reviewed_at")
    private LocalDateTime reviewedAt;

    @TableField("refunded_at")
    private LocalDateTime refundedAt;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
