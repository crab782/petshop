package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 通知级别枚举
 */
@Getter
public enum NoticeLevel {
    /**
     * 普通
     */
    NORMAL("normal", "普通"),
    
    /**
     * 重要
     */
    IMPORTANT("important", "重要"),
    
    /**
     * 紧急
     */
    URGENT("urgent", "紧急"),
    
    /**
     * 非常紧急
     */
    CRITICAL("critical", "非常紧急");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    NoticeLevel(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
