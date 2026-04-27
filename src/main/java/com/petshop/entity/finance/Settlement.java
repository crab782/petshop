package com.petshop.entity.finance;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 结算单实体类
 * 用于记录商家的结算单信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("settlement")
public class Settlement implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("settlement_no")
    private String settlementNo;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("settlement_period_start")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate settlementPeriodStart;

    @TableField("settlement_period_end")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate settlementPeriodEnd;

    @TableField("total_order_amount")
    private BigDecimal totalOrderAmount;

    @TableField("total_service_amount")
    private BigDecimal totalServiceAmount;

    @TableField("total_product_amount")
    private BigDecimal totalProductAmount;

    @TableField("total_refund_amount")
    private BigDecimal totalRefundAmount;

    @TableField("platform_commission")
    private BigDecimal platformCommission;

    @TableField("service_fee")
    private BigDecimal serviceFee;

    @TableField("penalty_amount")
    private BigDecimal penaltyAmount;

    @TableField("adjustment_amount")
    private BigDecimal adjustmentAmount;

    @TableField("settlement_amount")
    private BigDecimal settlementAmount;

    @TableField("commission_rate")
    private BigDecimal commissionRate;

    @TableField("order_count")
    private Integer orderCount;

    @TableField("service_order_count")
    private Integer serviceOrderCount;

    @TableField("product_order_count")
    private Integer productOrderCount;

    @TableField("refund_order_count")
    private Integer refundOrderCount;

    @TableField("status")
    private String status;

    @TableField("submitted_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime submittedAt;

    @TableField("completed_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime completedAt;

    @TableField("bank_name")
    private String bankName;

    @TableField("bank_account")
    private String bankAccount;

    @TableField("account_name")
    private String accountName;

    @TableField("transaction_no")
    private String transactionNo;

    @TableField("remark")
    private String remark;

    @TableField("created_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField("updated_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
