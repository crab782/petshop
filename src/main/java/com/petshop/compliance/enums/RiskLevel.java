package com.petshop.compliance.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 风险等级枚举
 * 
 * 定义风险评估的等级，用于风险预警和处理策略
 * 
 * @author Petshop Team
 * @since 2026-04-26
 */
@Getter
@AllArgsConstructor
public enum RiskLevel {

    /**
     * 高风险
     */
    HIGH("HIGH", "高风险", "存在严重违规行为或安全隐患，需要立即处理"),

    /**
     * 中风险
     */
    MEDIUM("MEDIUM", "中风险", "存在一定风险，需要关注并采取防范措施"),

    /**
     * 低风险
     */
    LOW("LOW", "低风险", "风险较低，常规监控即可");

    /**
     * 风险等级代码
     */
    private final String code;

    /**
     * 风险等级名称
     */
    private final String name;

    /**
     * 风险等级描述
     */
    private final String description;

    /**
     * 根据代码获取枚举
     *
     * @param code 风险等级代码
     * @return 风险等级枚举，不存在返回 null
     */
    public static RiskLevel fromCode(String code) {
        for (RiskLevel level : values()) {
            if (level.getCode().equals(code)) {
                return level;
            }
        }
        return null;
    }

    /**
     * 判断是否为高风险
     *
     * @param code 风险等级代码
     * @return true-高风险，false-非高风险
     */
    public static boolean isHighRisk(String code) {
        return HIGH.getCode().equals(code);
    }

    /**
     * 判断是否需要立即处理
     *
     * @param code 风险等级代码
     * @return true-需要立即处理，false-可延后处理
     */
    public static boolean requiresImmediateAction(String code) {
        return HIGH.getCode().equals(code);
    }

    /**
     * 获取风险等级分数范围
     *
     * @param level 风险等级
     * @return 分数范围描述
     */
    public static String getScoreRange(RiskLevel level) {
        switch (level) {
            case HIGH:
                return "80-100";
            case MEDIUM:
                return "50-79";
            case LOW:
                return "0-49";
            default:
                return "未知";
        }
    }
}
