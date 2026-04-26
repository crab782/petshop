package com.petshop.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 任务状态枚举
 */
@Getter
@AllArgsConstructor
public enum TaskStatus {
    /**
     * 待处理
     */
    PENDING("待处理"),

    /**
     * 进行中
     */
    IN_PROGRESS("进行中"),

    /**
     * 已完成
     */
    COMPLETED("已完成"),

    /**
     * 已取消
     */
    CANCELLED("已取消");

    private final String description;
}
