package com.petshop.compliance.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 数据分级枚举
 * 
 * 定义数据的安全等级，用于数据访问控制和脱敏策略
 * 
 * @author Petshop Team
 * @since 2026-04-26
 */
@Getter
@AllArgsConstructor
public enum DataClassification {

    /**
     * 公开数据
     */
    PUBLIC("PUBLIC", "公开数据", "可对外公开的数据，无访问限制"),

    /**
     * 内部数据
     */
    INTERNAL("INTERNAL", "内部数据", "仅限内部员工访问，需要身份认证"),

    /**
     * 敏感数据
     */
    SENSITIVE("SENSITIVE", "敏感数据", "包含个人隐私、商业机密等，需要严格管控"),

    /**
     * 机密数据
     */
    CONFIDENTIAL("CONFIDENTIAL", "机密数据", "核心商业机密、重要系统数据，最高级别保护");

    /**
     * 分级代码
     */
    private final String code;

    /**
     * 分级名称
     */
    private final String name;

    /**
     * 分级描述
     */
    private final String description;

    /**
     * 根据代码获取枚举
     *
     * @param code 分级代码
     * @return 数据分级枚举，不存在返回 null
     */
    public static DataClassification fromCode(String code) {
        for (DataClassification classification : values()) {
            if (classification.getCode().equals(code)) {
                return classification;
            }
        }
        return null;
    }

    /**
     * 判断是否需要脱敏
     *
     * @param code 分级代码
     * @return true-需要脱敏，false-不需要脱敏
     */
    public static boolean requiresMasking(String code) {
        return SENSITIVE.getCode().equals(code) || CONFIDENTIAL.getCode().equals(code);
    }

    /**
     * 判断是否需要特殊权限访问
     *
     * @param code 分级代码
     * @return true-需要特殊权限，false-普通权限即可
     */
    public static boolean requiresSpecialAccess(String code) {
        return CONFIDENTIAL.getCode().equals(code);
    }
}
