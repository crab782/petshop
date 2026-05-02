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
@TableName("platform_distribution_withdrawal")
public class DistributionWithdrawal implements Serializable {

    public Integer getUserId() {
        return this.distributorId;
    }

    public void setUserId(Integer userId) {
        this.distributorId = userId;
    }

    public BigDecimal getAmount() {
        return this.withdrawalAmount;
    }

    public void setAmount(BigDecimal amount) {
        this.withdrawalAmount = amount;
    }

    @TableField(exist = false)
    private Integer processedBy;

    @TableField(exist = false)
    private LocalDateTime processedAt;

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("distributor_id")
    private Integer distributorId;

    @TableField("withdrawal_amount")
    private BigDecimal withdrawalAmount;

    @TableField("handling_fee")
    private BigDecimal handlingFee;

    @TableField("actual_amount")
    private BigDecimal actualAmount;

    @TableField("withdrawal_method")
    private String withdrawalMethod;

    @TableField("bank_account")
    private String bankAccount;

    @TableField("bank_name")
    private String bankName;

    @TableField("account_holder")
    private String accountHolder;

    @TableField("alipay_account")
    private String alipayAccount;

    @TableField("wechat_account")
    private String wechatAccount;

    @TableField("status")
    private String status;

    @TableField("apply_time")
    private LocalDateTime applyTime;

    @TableField("audit_time")
    private LocalDateTime auditTime;

    @TableField("auditor_id")
    private Integer auditorId;

    @TableField("audit_remark")
    private String auditRemark;

    @TableField("reject_reason")
    private String rejectReason;

    @TableField("payment_time")
    private LocalDateTime paymentTime;

    @TableField("payment_no")
    private String paymentNo;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
