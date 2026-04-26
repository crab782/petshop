package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 通知类型枚举
 */
@Getter
public enum NoticeType {
    /**
     * 公司通知
     */
    COMPANY("company", "公司通知"),
    
    /**
     * 部门通知
     */
    DEPARTMENT("department", "部门通知"),
    
    /**
     * 会议通知
     */
    MEETING("meeting", "会议通知"),
    
    /**
     * 培训通知
     */
    TRAINING("training", "培训通知"),
    
    /**
     * 活动通知
     */
    ACTIVITY("activity", "活动通知"),
    
    /**
     * 放假通知
     */
    HOLIDAY("holiday", "放假通知"),
    
    /**
     * 制度通知
     */
    POLICY("policy", "制度通知"),
    
    /**
     * 人事通知
     */
    HR("hr", "人事通知"),
    
    /**
     * 财务通知
     */
    FINANCE("finance", "财务通知"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    NoticeType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
