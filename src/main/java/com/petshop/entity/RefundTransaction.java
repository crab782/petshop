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
@TableName("refund_transaction")
public class RefundTransaction implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("refund_id")
    private Integer refundId;

    @TableField("refund_no")
    private String refundNo;

    @TableField("transaction_id")
    private String transactionId;

    @TableField("refund_amount")
    private BigDecimal refundAmount;

    @TableField("status")
    private String status = "PENDING";

    @TableField("refund_method")
    private String refundMethod;

    @TableField("original_payment_method")
    private String originalPaymentMethod;

    @TableField("failure_reason")
    private String failureReason;

    @TableField("retry_count")
    private Integer retryCount = 0;

    @TableField("escrow_transaction_id")
    private Integer escrowTransactionId;

    @TableField("refund_proof")
    private String refundProof;

    @TableField("refunded_at")
    private LocalDateTime refundedAt;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private RefundApplication refundApplication;
}
