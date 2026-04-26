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
    REGULATION("制度");

    private final String description;
}
