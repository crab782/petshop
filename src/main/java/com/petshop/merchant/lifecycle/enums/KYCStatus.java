package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * KYC 认证状态枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum KYCStatus {
    
    /**
     * 待提交
     */
    PENDING("PENDING", "待提交"),
    
    /**
     * 审核中
     */
    REVIEWING("REVIEWING", "审核中"),
    
    /**
     * 已认证
     */
    APPROVED("APPROVED", "已认证"),
    
    /**
     * 已驳回
     */
    REJECTED("REJECTED", "已驳回");
    
    private final String code;
    private final String description;
    
    KYCStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return KYCStatus 枚举
     */
    public static KYCStatus getByCode(String code) {
        for (KYCStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        return null;
    }
}
