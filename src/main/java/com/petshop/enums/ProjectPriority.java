package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 项目优先级枚举
 */
@Getter
public enum ProjectPriority {
    /**
     * 低
     */
    LOW("low", "低"),
    
    /**
     * 中
     */
    MEDIUM("medium", "中"),
    
    /**
     * 高
     */
    HIGH("high", "高"),
    
    /**
     * 紧急
     */
    URGENT("urgent", "紧急");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    ProjectPriority(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
