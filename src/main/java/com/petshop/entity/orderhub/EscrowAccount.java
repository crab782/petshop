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
@TableName("escrow_account")
public class EscrowAccount implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("user_type")
    private String userType;

    @TableField("account_no")
    private String accountNo;

    @TableField("account_name")
    private String accountName;

    @TableField("account_type")
    private String accountType;

    @TableField("balance")
    private BigDecimal balance;

    @TableField("frozen_amount")
    private BigDecimal frozenAmount;

    @TableField("pending_amount")
    private BigDecimal pendingAmount;

    @TableField("total_income")
    private BigDecimal totalIncome;

    @TableField("total_outcome")
    private BigDecimal totalOutcome;

    @TableField("status")
    private String status;

    @TableField("bank_name")
    private String bankName;

    @TableField("bank_account")
    private String bankAccount;

    @TableField("alipay_account")
    private String alipayAccount;

    @TableField("wechat_account")
    private String wechatAccount;

    @TableField("last_transaction_time")
    private LocalDateTime lastTransactionTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
