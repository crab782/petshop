package com.petshop.compliance.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 健康状态枚举
 * 
 * 定义宠物的健康状态，用于医疗服务和健康管理
 * 
 * @author Petshop Team
 * @since 2026-04-26
 */
@Getter
@AllArgsConstructor
public enum HealthStatus {

    /**
     * 健康
     */
    HEALTHY("HEALTHY", "健康", "宠物身体健康，无疾病"),

    /**
     * 患病
     */
    SICK("SICK", "患病", "宠物患有疾病，需要治疗"),

    /**
     * 康复中
     */
    RECOVERING("RECOVERING", "康复中", "宠物正在康复期，需要继续观察");

    /**
     * 健康状态代码
     */
    private final String code;

    /**
     * 健康状态名称
     */
    private final String name;

    /**
     * 健康状态描述
     */
    private final String description;

    /**
     * 根据代码获取枚举
     *
     * @param code 健康状态代码
     * @return 健康状态枚举，不存在返回 null
     */
    public static HealthStatus fromCode(String code) {
        for (HealthStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        return null;
    }

    /**
     * 判断是否需要医疗关注
     *
     * @param code 健康状态代码
     * @return true-需要关注，false-无需特别关注
     */
    public static boolean requiresMedicalAttention(String code) {
        return SICK.getCode().equals(code) || RECOVERING.getCode().equals(code);
    }

    /**
     * 判断是否适合进行某些服务（如美容、寄养等）
     *
     * @param code 健康状态代码
     * @return true-适合，false-不适合
     */
    public static boolean isSuitableForService(String code) {
        return HEALTHY.getCode().equals(code) || RECOVERING.getCode().equals(code);
    }
}
