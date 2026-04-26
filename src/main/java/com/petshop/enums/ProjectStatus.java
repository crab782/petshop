package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 项目状态枚举
 */
@Getter
public enum ProjectStatus {
    /**
     * 立项中
     */
    INITIATING("initiating", "立项中"),
    
    /**
     * 计划中
     */
    PLANNING("planning", "计划中"),
    
    /**
     * 执行中
     */
    IN_PROGRESS("in_progress", "执行中"),
    
    /**
     * 监控中
     */
    MONITORING("monitoring", "监控中"),
    
    /**
     * 已完成
     */
    COMPLETED("completed", "已完成"),
    
    /**
     * 已暂停
     */
    SUSPENDED("suspended", "已暂停"),
    
    /**
     * 已取消
     */
    CANCELLED("cancelled", "已取消");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    ProjectStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
