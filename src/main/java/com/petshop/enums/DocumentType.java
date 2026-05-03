package com.petshop.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 公文类型枚举
 */
@Getter
@AllArgsConstructor
public enum DocumentType {
    /**
     * 通知
     */
    NOTICE("通知"),

    /**
     * 公告
     */
    ANNOUNCEMENT("公告"),

    /**
     * 制度
     */
    REGULATION("制度"),

    /**
     * 决定
     */
    DECISION("决定"),

    /**
     * 通报
     */
    BULLETIN("通报"),

    /**
     * 报告
     */
    REPORT("报告"),

    /**
     * 请示
     */
    REQUEST("请示"),

    /**
     * 批复
     */
    REPLY("批复"),

    /**
     * 函
     */
    LETTER("函"),

    /**
     * 纪要
     */
    MINUTES("纪要");

    private final String description;
}
