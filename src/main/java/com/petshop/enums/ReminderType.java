package com.petshop.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 提醒类型枚举
 */
@Getter
@AllArgsConstructor
public enum ReminderType {
    /**
     * 审批提醒
     */
    APPROVAL("审批提醒"),

    /**
     * 会议提醒
     */
    MEETING("会议提醒"),

    /**
     * 任务提醒
     */
    TASK("任务提醒"),

    /**
     * 公文提醒
     */
    DOCUMENT("公文提醒");

    private final String description;
}
