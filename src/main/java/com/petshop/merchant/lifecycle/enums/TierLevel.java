package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * 商户层级枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum TierLevel {
    
    /**
     * 青铜
     */
    BRONZE("BRONZE", "青铜"),
    
    /**
     * 白银
     */
    SILVER("SILVER", "白银"),
    
    /**
     * 黄金
     */
    GOLD("GOLD", "黄金"),
    
    /**
     * 白金
     */
    PLATINUM("PLATINUM", "白金"),
    
    /**
     * 钻石
     */
    DIAMOND("DIAMOND", "钻石");
    
    private final String code;
    private final String description;
    
    TierLevel(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return TierLevel 枚举
     */
    public static TierLevel getByCode(String code) {
        for (TierLevel level : values()) {
            if (level.getCode().equals(code)) {
                return level;
            }
        }
        return null;
    }
}
