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
 * 保证金管理表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("deposit_management")
public class DepositManagement implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 保证金 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 保证金类型：1-入驻保证金，2-活动保证金，3-其他保证金
     */
    @TableField("deposit_type")
    private Integer depositType;

    /**
     * 应缴保证金金额
     */
    @TableField("required_amount")
    private BigDecimal requiredAmount;

    /**
     * 已缴保证金金额
     */
    @TableField("paid_amount")
    private BigDecimal paidAmount;

    /**
     * 冻结保证金金额
     */
    @TableField("frozen_amount")
    private BigDecimal frozenAmount;

    /**
     * 可用保证金金额
     */
    @TableField("available_amount")
    private BigDecimal availableAmount;

    /**
     * 扣除保证金金额
     */
    @TableField("deducted_amount")
    private BigDecimal deductedAmount;

    /**
     * 退还保证金金额
     */
    @TableField("refunded_amount")
    private BigDecimal refundedAmount;

    /**
     * 补缴保证金金额
     */
    @TableField("supplement_amount")
    private BigDecimal supplementAmount;

    /**
     * 缴纳状态：0-未缴纳，1-部分缴纳，2-已缴纳，3-已退还，4-已扣除
     */
    @TableField("payment_status")
    private Integer paymentStatus;

    /**
     * 缴纳时间
     */
    @TableField("payment_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime paymentTime;

    /**
     * 缴纳方式：1-银行转账，2-在线支付
     */
    @TableField("payment_method")
    private Integer paymentMethod;

    /**
     * 缴纳凭证 URL
     */
    @TableField("payment_voucher")
    private String paymentVoucher;

    /**
     * 退还申请时间
     */
    @TableField("refund_apply_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime refundApplyTime;

    /**
     * 退还状态：0-未申请，1-审核中，2-审核通过，3-审核驳回，4-已退还
     */
    @TableField("refund_status")
    private Integer refundStatus;

    /**
     * 退还时间
     */
    @TableField("refund_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime refundTime;

    /**
     * 退还原因
     */
    @TableField("refund_reason")
    private String refundReason;

    /**
     * 扣除原因
     */
    @TableField("deduct_reason")
    private String deductReason;

    /**
     * 审核人 ID
     */
    @TableField("auditor_id")
    private Long auditorId;

    /**
     * 审核时间
     */
    @TableField("audit_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
