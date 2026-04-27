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
 * 平台收入实体类
 * 用于记录平台的所有收入
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("platform_income")
public class PlatformIncome implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("income_no")
    private String incomeNo;

    @TableField("income_type")
    private String incomeType;

    @TableField("source_type")
    private String sourceType;

    @TableField("source_id")
    private Long sourceId;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("user_id")
    private Long userId;

    @TableField("order_no")
    private String orderNo;

    @TableField("income_amount")
    private BigDecimal incomeAmount;

    @TableField("commission_rate")
    private BigDecimal commissionRate;

    @TableField("service_fee_rate")
    private BigDecimal serviceFeeRate;

    @TableField("tax_amount")
    private BigDecimal taxAmount;

    @TableField("net_income")
    private BigDecimal netIncome;

    @TableField("payment_method")
    private String paymentMethod;

    @TableField("payment_channel")
    private String paymentChannel;

    @TableField("transaction_no")
    private String transactionNo;

    @TableField("income_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate incomeDate;

    @TableField("settlement_status")
    private String settlementStatus;

    @TableField("settlement_id")
    private Long settlementId;

    @TableField("settled_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime settledAt;

    @TableField("remark")
    private String remark;

    @TableField("created_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField("updated_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
