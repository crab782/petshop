package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * 资质类型枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum QualificationType {
    
    /**
     * 营业执照
     */
    BUSINESS_LICENSE("BUSINESS_LICENSE", "营业执照"),
    
    /**
     * 食品经营许可证
     */
    FOOD_OPERATION_LICENSE("FOOD_OPERATION_LICENSE", "食品经营许可证"),
    
    /**
     * 动物诊疗许可证
     */
    ANIMAL_TREATMENT_LICENSE("ANIMAL_TREATMENT_LICENSE", "动物诊疗许可证"),
    
    /**
     * 其他资质
     */
    OTHER("OTHER", "其他");
    
    private final String code;
    private final String description;
    
    QualificationType(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return QualificationType 枚举
     */
    public static QualificationType getByCode(String code) {
        for (QualificationType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return null;
    }
}
