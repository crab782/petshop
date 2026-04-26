package com.petshop.compliance.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 资质类型枚举
 * 
 * 定义平台商家需要提供的各类资质证明类型
 * 
 * @author Petshop Team
 * @since 2026-04-26
 */
@Getter
@AllArgsConstructor
public enum QualificationType {

    /**
     * 营业执照
     */
    SHOP("SHOP", "营业执照", "商家营业执照，证明合法经营资格"),

    /**
     * 动物诊疗许可证
     */
    VETERINARY("VETERINARY", "动物诊疗许可证", "动物诊疗机构执业许可证，提供医疗服务必备"),

    /**
     * 供应商资质
     */
    SUPPLIER("SUPPLIER", "供应商资质", "供应商经营许可证、产品质量认证等"),

    /**
     * 活体宠物销售许可
     */
    LIVE_PET("LIVE_PET", "活体宠物销售许可", "活体宠物经营备案证明、检疫合格证等");

    /**
     * 资质类型代码
     */
    private final String code;

    /**
     * 资质类型名称
     */
    private final String name;

    /**
     * 资质类型描述
     */
    private final String description;

    /**
     * 根据代码获取枚举
     *
     * @param code 资质类型代码
     * @return 资质类型枚举，不存在返回 null
     */
    public static QualificationType fromCode(String code) {
        for (QualificationType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return null;
    }

    /**
     * 判断是否为必需资质
     *
     * @param code 资质类型代码
     * @return true-必需，false-可选
     */
    public static boolean isRequired(String code) {
        return SHOP.getCode().equals(code) || VETERINARY.getCode().equals(code);
    }
}
