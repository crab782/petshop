package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * 审核状态枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum ReviewStatus {
    
    /**
     * 待审核
     */
    PENDING("PENDING", "待审核"),
    
    /**
     * 已通过
     */
    APPROVED("APPROVED", "已通过"),
    
    /**
     * 已驳回
     */
    REJECTED("REJECTED", "已驳回"),
    
    /**
     * 需补充材料
     */
    SUPPLEMENT("SUPPLEMENT", "需补充材料");
    
    private final String code;
    private final String description;
    
    ReviewStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return ReviewStatus 枚举
     */
    public static ReviewStatus getByCode(String code) {
        for (ReviewStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        return null;
    }
}
