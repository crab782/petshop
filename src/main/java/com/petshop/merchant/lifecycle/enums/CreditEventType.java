package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * 信用事件类型枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum CreditEventType {
    
    /**
     * 正面事件
     */
    POSITIVE("POSITIVE", "正面事件"),
    
    /**
     * 负面事件
     */
    NEGATIVE("NEGATIVE", "负面事件");
    
    private final String code;
    private final String description;
    
    CreditEventType(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return CreditEventType 枚举
     */
    public static CreditEventType getByCode(String code) {
        for (CreditEventType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return null;
    }
}
