package com.petshop.compliance.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 宠物性别枚举
 * 
 * 定义宠物的性别类型
 * 
 * @author Petshop Team
 * @since 2026-04-26
 */
@Getter
@AllArgsConstructor
public enum PetGender {

    /**
     * 雄性
     */
    MALE("MALE", "雄性", "公"),

    /**
     * 雌性
     */
    FEMALE("FEMALE", "雌性", "母"),

    /**
     * 未知
     */
    UNKNOWN("UNKNOWN", "未知", "未知");

    /**
     * 性别代码
     */
    private final String code;

    /**
     * 性别名称
     */
    private final String name;

    /**
     * 性别描述（中文简称）
     */
    private final String description;

    /**
     * 根据代码获取枚举
     *
     * @param code 性别代码
     * @return 宠物性别枚举，不存在返回 null
     */
    public static PetGender fromCode(String code) {
        for (PetGender gender : values()) {
            if (gender.getCode().equals(code)) {
                return gender;
            }
        }
        return null;
    }

    /**
     * 根据中文描述获取枚举
     *
     * @param description 中文描述
     * @return 宠物性别枚举，不存在返回 null
     */
    public static PetGender fromDescription(String description) {
        for (PetGender gender : values()) {
            if (gender.getDescription().equals(description)) {
                return gender;
            }
        }
        return null;
    }
}
