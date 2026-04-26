package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * 商户类型枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum MerchantType {
    
    /**
     * 个体工商户
     */
    INDIVIDUAL("INDIVIDUAL", "个体工商户"),
    
    /**
     * 企业商户
     */
    ENTERPRISE("ENTERPRISE", "企业商户"),
    
    /**
     * 连锁品牌
     */
    CHAIN("CHAIN", "连锁品牌");
    
    private final String code;
    private final String description;
    
    MerchantType(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return MerchantType 枚举
     */
    public static MerchantType getByCode(String code) {
        for (MerchantType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return null;
    }
}
