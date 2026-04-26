package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 优惠规则响应 DTO
 */
@Data
public class PromotionRuleResponse {
    
    /**
     * 规则 ID
     */
    private Integer id;
    
    /**
     * 规则名称
     */
    private String ruleName;
    
    /**
     * 优惠类型
     */
    private String promotionType;
    
    /**
     * 优惠金额/折扣
     */
    private BigDecimal discountValue;
    
    /**
     * 优惠类型
     */
    private String discountType;
    
    /**
     * 最低消费金额
     */
    private BigDecimal minPurchaseAmount;
    
    /**
     * 最大优惠金额
     */
    private BigDecimal maxDiscountAmount;
    
    /**
     * 适用范围
     */
    private String applicableScope;
    
    /**
     * 使用次数限制
     */
    private Integer usageLimit;
    
    /**
     * 每人限用次数
     */
    private Integer perUserLimit;
    
    /**
     * 开始时间
     */
    private LocalDateTime startTime;
    
    /**
     * 结束时间
     */
    private LocalDateTime endTime;
    
    /**
     * 状态
     */
    private String status;
    
    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
