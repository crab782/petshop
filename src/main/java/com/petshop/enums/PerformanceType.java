package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 绩效类型枚举
 */
@Getter
public enum PerformanceType {
    /**
     * 月度考核
     */
    MONTHLY("monthly", "月度考核"),
    
    /**
     * 季度考核
     */
    QUARTERLY("quarterly", "季度考核"),
    
    /**
     * 半年度考核
     */
    HALF_YEARLY("half_yearly", "半年度考核"),
    
    /**
     * 年度考核
     */
    YEARLY("yearly", "年度考核"),
    
    /**
     * 转正考核
     */
    PROBATION("probation", "转正考核"),
    
    /**
     * 晋升考核
     */
    PROMOTION("promotion", "晋升考核"),
    
    /**
     * 项目考核
     */
    PROJECT("project", "项目考核"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    PerformanceType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
