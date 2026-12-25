package com.petshop.enums;

import lombok.Getter;

/**
 * 任务优先级枚举
 */
@Getter
public enum TaskPriority {
    /**
     * 低优先级
     */
    LOW("低"),

    /**
     * 中优先级
     */
    MEDIUM("中"),

    /**
     * 高优先级
     */
    HIGH("高"),

    /**
     * 紧急
     */
    URGENT("紧急");

    TaskPriority(String description) {
        this.description = description;
    }

    private final String description;
}
