package com.petshop.entity.orderhub;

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
@TableName("escrow_transaction")
public class EscrowTransaction implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("transaction_no")
    private String transactionNo;

    @TableField("account_id")
    private Integer accountId;

    @TableField("user_id")
    private Integer userId;

    @TableField("transaction_type")
    private String transactionType;

    @TableField("business_type")
    private String businessType;

    @TableField("business_id")
    private Integer businessId;

    @TableField("amount")
    private BigDecimal amount;

    @TableField("balance_before")
    private BigDecimal balanceBefore;

    @TableField("balance_after")
    private BigDecimal balanceAfter;

    @TableField("frozen_amount")
    private BigDecimal frozenAmount;

    @TableField("status")
    private String status;

    @TableField("remark")
    private String remark;

    @TableField("operator_id")
    private Integer operatorId;

    @TableField("operator_type")
    private String operatorType;

    @TableField("transaction_time")
    private LocalDateTime transactionTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
