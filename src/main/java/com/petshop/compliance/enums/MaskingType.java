package com.petshop.compliance.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 脱敏类型枚举
 * 
 * 定义数据脱敏的处理方式
 * 
 * @author Petshop Team
 * @since 2026-04-26
 */
@Getter
@AllArgsConstructor
public enum MaskingType {

    /**
     * 替换脱敏
     */
    REPLACE("REPLACE", "替换脱敏", "使用特定字符替换敏感信息，如手机号中间 4 位用*替换"),

    /**
     * 隐藏脱敏
     */
    HIDE("HIDE", "隐藏脱敏", "完全隐藏敏感信息，不显示任何内容"),

    /**
     * 加密脱敏
     */
    ENCRYPT("ENCRYPT", "加密脱敏", "使用加密算法对敏感信息进行加密处理");

    /**
     * 脱敏类型代码
     */
    private final String code;

    /**
     * 脱敏类型名称
     */
    private final String name;

    /**
     * 脱敏类型描述
     */
    private final String description;

    /**
     * 根据代码获取枚举
     *
     * @param code 脱敏类型代码
     * @return 脱敏类型枚举，不存在返回 null
     */
    public static MaskingType fromCode(String code) {
        for (MaskingType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return null;
    }

    /**
     * 判断是否为可逆脱敏
     *
     * @param code 脱敏类型代码
     * @return true-可逆，false-不可逆
     */
    public static boolean isReversible(String code) {
        return ENCRYPT.getCode().equals(code);
    }
}
