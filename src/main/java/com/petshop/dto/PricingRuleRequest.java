package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 定价规则请求 DTO
 */
@Data
public class PricingRuleRequest {
    
    /**
     * 规则名称
     */
    @NotBlank(message = "规则名称不能为空")
    private String ruleName;
    
    /**
     * 规则类型：service, product, appointment
     */
    private String ruleType;
    
    /**
     * 适用范围：all, category, merchant
     */
    private String applicableScope;
    
    /**
     * 定价方式：fixed, dynamic, tiered
     */
    private String pricingMethod;
    
    /**
     * 基础价格
     */
    private BigDecimal basePrice;
    
    /**
     * 最低价格
     */
    private BigDecimal minPrice;
    
    /**
     * 最高价格
     */
    private BigDecimal maxPrice;
    
    /**
     * 价格单位：time, item, hour
     */
    private String priceUnit;
    
    /**
     * 平台佣金比例
     */
    private BigDecimal commissionRate;
    
    /**
     * 状态：active, inactive
     */
    private String status;
    
    /**
     * 生效日期
     */
    private LocalDate effectiveDate;
    
    /**
     * 失效日期
     */
    private LocalDate expiryDate;
}
