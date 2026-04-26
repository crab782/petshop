package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 报告类型枚举
 */
@Getter
public enum ReportType {
    /**
     * 日报
     */
    DAILY("daily", "日报"),
    
    /**
     * 周报
     */
    WEEKLY("weekly", "周报"),
    
    /**
     * 月报
     */
    MONTHLY("monthly", "月报"),
    
    /**
     * 季报
     */
    QUARTERLY("quarterly", "季报"),
    
    /**
     * 年报
     */
    YEARLY("yearly", "年报"),
    
    /**
     * 项目报告
     */
    PROJECT("project", "项目报告"),
    
    /**
     * 总结报告
     */
    SUMMARY("summary", "总结报告"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    ReportType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
