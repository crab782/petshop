package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 出差类型枚举
 */
@Getter
public enum TravelType {
    /**
     * 商务洽谈
     */
    BUSINESS_NEGOTIATION("business_negotiation", "商务洽谈"),
    
    /**
     * 参加会议
     */
    MEETING("meeting", "参加会议"),
    
    /**
     * 参加培训
     */
    TRAINING("training", "参加培训"),
    
    /**
     * 项目支持
     */
    PROJECT_SUPPORT("project_support", "项目支持"),
    
    /**
     * 客户拜访
     */
    CUSTOMER_VISIT("customer_visit", "客户拜访"),
    
    /**
     * 市场调研
     */
    MARKET_RESEARCH("market_research", "市场调研"),
    
    /**
     * 技术支持
     */
    TECHNICAL_SUPPORT("technical_support", "技术支持"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    TravelType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
