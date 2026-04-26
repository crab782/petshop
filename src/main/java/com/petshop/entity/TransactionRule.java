package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 交易规则表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("transaction_rule")
public class TransactionRule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("rule_name")
    private String ruleName;

    @TableField("rule_type")
    private String ruleType;

    @TableField("payment_methods")
    private String paymentMethods;

    @TableField("min_payment_amount")
    private BigDecimal minPaymentAmount;

    @TableField("max_payment_amount")
    private BigDecimal maxPaymentAmount;

    @TableField("refund_deadline")
    private Integer refundDeadline;

    @TableField("refund_fee_rate")
    private BigDecimal refundFeeRate;

    @TableField("settlement_cycle")
    private Integer settlementCycle;

    @TableField("settlement_min_amount")
    private BigDecimal settlementMinAmount;

    @TableField("escrow_period")
    private Integer escrowPeriod;

    @TableField("auto_confirm_days")
    private Integer autoConfirmDays;

    @TableField("status")
    private String status;

    @TableField("created_by")
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
