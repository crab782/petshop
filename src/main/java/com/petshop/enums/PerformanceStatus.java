package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 绩效状态枚举
 */
@Getter
public enum PerformanceStatus {
    /**
     * 待自评
     */
    PENDING_SELF("pending_self", "待自评"),
    
    /**
     * 待上级评分
     */
    PENDING_SUPERVISOR("pending_supervisor", "待上级评分"),
    
    /**
     * 待确认
     */
    PENDING_CONFIRM("pending_confirm", "待确认"),
    
    /**
     * 已完成
     */
    COMPLETED("completed", "已完成"),
    
    /**
     * 已归档
     */
    ARCHIVED("archived", "已归档");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    PerformanceStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
