package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * 信用等级枚举
 * 
 * 定义商户信用等级，根据信用分数划分不同等级
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum CreditLevel {
    
    /**
     * 优秀（90-100分）
     */
    EXCELLENT("EXCELLENT", "优秀", 90, 100),
    
    /**
     * 良好（80-89分）
     */
    GOOD("GOOD", "良好", 80, 89),
    
    /**
     * 一般（70-79分）
     */
    AVERAGE("AVERAGE", "一般", 70, 79),
    
    /**
     * 较差（60-69分）
     */
    POOR("POOR", "较差", 60, 69),
    
    /**
     * 差（0-59分）
     */
    BAD("BAD", "差", 0, 59);
    
    /**
     * 等级代码
     */
    private final String code;
    
    /**
     * 等级名称
     */
    private final String name;
    
    /**
     * 最低分数
     */
    private final int minScore;
    
    /**
     * 最高分数
     */
    private final int maxScore;
    
    CreditLevel(String code, String name, int minScore, int maxScore) {
        this.code = code;
        this.name = name;
        this.minScore = minScore;
        this.maxScore = maxScore;
    }
    
    /**
     * 根据分数获取信用等级
     * 
     * @param score 信用分数
     * @return CreditLevel 信用等级
     */
    public static CreditLevel getByScore(int score) {
        for (CreditLevel level : values()) {
            if (score >= level.getMinScore() && score <= level.getMaxScore()) {
                return level;
            }
        }
        return BAD;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return CreditLevel 枚举
     */
    public static CreditLevel getByCode(String code) {
        for (CreditLevel level : values()) {
            if (level.getCode().equals(code)) {
                return level;
            }
        }
        return null;
    }
}
