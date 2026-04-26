package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 定价规则响应 DTO
 */
@Data
public class PricingRuleResponse {
    
    /**
     * 规则 ID
     */
    private Integer id;
    
    /**
     * 规则名称
     */
    private String ruleName;
    
    /**
     * 规则类型
     */
    private String ruleType;
    
    /**
     * 适用范围
     */
    private String applicableScope;
    
    /**
     * 定价方式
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
     * 价格单位
     */
    private String priceUnit;
    
    /**
     * 平台佣金比例
     */
    private BigDecimal commissionRate;
    
    /**
     * 状态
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
    
    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
