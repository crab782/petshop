package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;

/**
 * 交易规则请求 DTO
 */
@Data
public class TransactionRuleRequest {
    
    /**
     * 规则名称
     */
    private String ruleName;
    
    /**
     * 规则类型：payment, refund, settlement
     */
    private String ruleType;
    
    /**
     * 支付方式（JSON 数组）
     */
    private String paymentMethods;
    
    /**
     * 最低支付金额
     */
    private BigDecimal minPaymentAmount;
    
    /**
     * 最高支付金额
     */
    private BigDecimal maxPaymentAmount;
    
    /**
     * 退款截止时间（天）
     */
    private Integer refundDeadline;
    
    /**
     * 退款手续费比例
     */
    private BigDecimal refundFeeRate;
    
    /**
     * 结算周期（天）
     */
    private Integer settlementCycle;
    
    /**
     * 最低结算金额
     */
    private BigDecimal settlementMinAmount;
    
    /**
     * 担保期（天）
     */
    private Integer escrowPeriod;
    
    /**
     * 自动确认收货天数
     */
    private Integer autoConfirmDays;
    
    /**
     * 状态：active, inactive
     */
    private String status;
}
