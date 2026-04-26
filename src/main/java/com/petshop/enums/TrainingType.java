package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 培训类型枚举
 */
@Getter
public enum TrainingType {
    /**
     * 入职培训
     */
    ORIENTATION("orientation", "入职培训"),
    
    /**
     * 技能培训
     */
    SKILL("skill", "技能培训"),
    
    /**
     * 管理培训
     */
    MANAGEMENT("management", "管理培训"),
    
    /**
     * 安全培训
     */
    SAFETY("safety", "安全培训"),
    
    /**
     * 产品培训
     */
    PRODUCT("product", "产品培训"),
    
    /**
     * 销售培训
     */
    SALES("sales", "销售培训"),
    
    /**
     * 技术培训
     */
    TECHNICAL("technical", "技术培训"),
    
    /**
     * 外部培训
     */
    EXTERNAL("external", "外部培训"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    TrainingType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
