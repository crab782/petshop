package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * KYC 认证类型枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum KYCType {
    
    /**
     * 个人认证
     */
    INDIVIDUAL("INDIVIDUAL", "个人认证"),
    
    /**
     * 企业认证
     */
    ENTERPRISE("ENTERPRISE", "企业认证");
    
    private final String code;
    private final String description;
    
    KYCType(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return KYCType 枚举
     */
    public static KYCType getByCode(String code) {
        for (KYCType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return null;
    }
}
