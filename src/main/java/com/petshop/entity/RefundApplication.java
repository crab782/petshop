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
@TableName("refund_application")
public class RefundApplication implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("refund_no")
    private String refundNo;

    @TableField("order_type")
    private String orderType;

    @TableField("order_id")
    private Integer orderId;

    @TableField("order_no")
    private String orderNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("refund_type")
    private String refundType;

    @TableField("refund_amount")
    private BigDecimal refundAmount;

    @TableField("original_amount")
    private BigDecimal originalAmount;

    @TableField("reason_type")
    private String reasonType;

    @TableField("reason")
    private String reason;

    @TableField("evidence")
    private String evidence;

    @TableField("description")
    private String description;

    @TableField("status")
    private String status = "PENDING";

    @TableField("priority_level")
    private String priorityLevel;

    @TableField("auto_review_result")
    private String autoReviewResult;

    @TableField("auto_review_reason")
    private String autoReviewReason;

    @TableField("review_result")
    private String reviewResult;

    @TableField("reviewer_id")
    private Integer reviewerId;

    @TableField("reviewer_name")
    private String reviewerName;

    @TableField("reviewed_at")
    private LocalDateTime reviewedAt;

    @TableField("arbitrator_id")
    private Integer arbitratorId;

    @TableField("arbitrator_name")
    private String arbitratorName;

    @TableField("assigned_at")
    private LocalDateTime assignedAt;

    @TableField("decision_result")
    private String decisionResult;

    @TableField("decision_reason")
    private String decisionReason;

    @TableField("decided_at")
    private LocalDateTime decidedAt;

    @TableField("refund_method")
    private String refundMethod;

    @TableField("refund_transaction_id")
    private String refundTransactionId;

    @TableField("refunded_at")
    private LocalDateTime refundedAt;

    @TableField("escrow_account_id")
    private Integer escrowAccountId;

    @TableField("completion_status")
    private String completionStatus;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private Merchant merchant;

    @TableField(exist = false)
    private ProductOrder productOrder;

    @TableField(exist = false)
    private Appointment appointment;
}
