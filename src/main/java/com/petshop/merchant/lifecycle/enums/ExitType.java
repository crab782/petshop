package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * 退出类型枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum ExitType {
    
    /**
     * 主动退出
     */
    VOLUNTARY("VOLUNTARY", "主动退出"),
    
    /**
     * 强制清退
     */
    FORCED("FORCED", "强制清退");
    
    private final String code;
    private final String description;
    
    ExitType(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return ExitType 枚举
     */
    public static ExitType getByCode(String code) {
        for (ExitType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return null;
    }
}
