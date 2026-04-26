package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 培训状态枚举
 */
@Getter
public enum TrainingStatus {
    /**
     * 计划中
     */
    PLANNED("planned", "计划中"),
    
    /**
     * 报名中
     */
    ENROLLING("enrolling", "报名中"),
    
    /**
     * 进行中
     */
    IN_PROGRESS("in_progress", "进行中"),
    
    /**
     * 已完成
     */
    COMPLETED("completed", "已完成"),
    
    /**
     * 已取消
     */
    CANCELLED("cancelled", "已取消");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    TrainingStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
