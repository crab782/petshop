package com.petshop.compliance.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 审核阶段枚举
 * 
 * 定义审核流程的当前阶段
 * 
 * @author Petshop Team
 * @since 2026-04-26
 */
@Getter
@AllArgsConstructor
public enum AuditStage {

    /**
     * 初审阶段
     */
    PRELIMINARY("PRELIMINARY", "初审", "初步审核，检查资料完整性和合规性"),

    /**
     * 终审阶段
     */
    FINAL("FINAL", "终审", "最终审核，确认资质真实性和有效性");

    /**
     * 阶段代码
     */
    private final String code;

    /**
     * 阶段名称
     */
    private final String name;

    /**
     * 阶段描述
     */
    private final String description;

    /**
     * 根据代码获取枚举
     *
     * @param code 阶段代码
     * @return 审核阶段枚举，不存在返回 null
     */
    public static AuditStage fromCode(String code) {
        for (AuditStage stage : values()) {
            if (stage.getCode().equals(code)) {
                return stage;
            }
        }
        return null;
    }

    /**
     * 判断是否为初审阶段
     *
     * @param code 阶段代码
     * @return true-初审，false-非初审
     */
    public static boolean isPreliminary(String code) {
        return PRELIMINARY.getCode().equals(code);
    }

    /**
     * 判断是否为终审阶段
     *
     * @param code 阶段代码
     * @return true-终审，false-非终审
     */
    public static boolean isFinal(String code) {
        return FINAL.getCode().equals(code);
    }
}
