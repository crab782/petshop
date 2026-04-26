package com.petshop.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 公文状态枚举
 */
@Getter
@AllArgsConstructor
public enum DocumentStatus {
    /**
     * 草稿
     */
    DRAFT("草稿"),

    /**
     * 已发布
     */
    PUBLISHED("已发布"),

    /**
     * 已归档
     */
    ARCHIVED("已归档");

    private final String description;
}
