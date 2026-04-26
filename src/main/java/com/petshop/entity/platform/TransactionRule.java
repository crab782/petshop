package com.petshop.entity.platform;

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
    private String status = "active";

    @TableField("created_by")
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getRuleName() { return ruleName; }
    public void setRuleName(String ruleName) { this.ruleName = ruleName; }
    public String getRuleType() { return ruleType; }
    public void setRuleType(String ruleType) { this.ruleType = ruleType; }
    public String getPaymentMethods() { return paymentMethods; }
    public void setPaymentMethods(String paymentMethods) { this.paymentMethods = paymentMethods; }
    public BigDecimal getMinPaymentAmount() { return minPaymentAmount; }
    public void setMinPaymentAmount(BigDecimal minPaymentAmount) { this.minPaymentAmount = minPaymentAmount; }
    public BigDecimal getMaxPaymentAmount() { return maxPaymentAmount; }
    public void setMaxPaymentAmount(BigDecimal maxPaymentAmount) { this.maxPaymentAmount = maxPaymentAmount; }
    public Integer getRefundDeadline() { return refundDeadline; }
    public void setRefundDeadline(Integer refundDeadline) { this.refundDeadline = refundDeadline; }
    public BigDecimal getRefundFeeRate() { return refundFeeRate; }
    public void setRefundFeeRate(BigDecimal refundFeeRate) { this.refundFeeRate = refundFeeRate; }
    public Integer getSettlementCycle() { return settlementCycle; }
    public void setSettlementCycle(Integer settlementCycle) { this.settlementCycle = settlementCycle; }
    public BigDecimal getSettlementMinAmount() { return settlementMinAmount; }
    public void setSettlementMinAmount(BigDecimal settlementMinAmount) { this.settlementMinAmount = settlementMinAmount; }
    public Integer getEscrowPeriod() { return escrowPeriod; }
    public void setEscrowPeriod(Integer escrowPeriod) { this.escrowPeriod = escrowPeriod; }
    public Integer getAutoConfirmDays() { return autoConfirmDays; }
    public void setAutoConfirmDays(Integer autoConfirmDays) { this.autoConfirmDays = autoConfirmDays; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getCreatedBy() { return createdBy; }
    public void setCreatedBy(Integer createdBy) { this.createdBy = createdBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
