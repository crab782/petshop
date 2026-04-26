package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 图书状态枚举
 */
@Getter
public enum BookStatus {
    /**
     * 在馆
     */
    AVAILABLE("available", "在馆"),
    
    /**
     * 借出
     */
    BORROWED("borrowed", "借出"),
    
    /**
     * 预订
     */
    RESERVED("reserved", "预订"),
    
    /**
     * 维修中
     */
    MAINTENANCE("maintenance", "维修中"),
    
    /**
     * 丢失
     */
    LOST("lost", "丢失"),
    
    /**
     * 报废
     */
    SCRAPPED("scrapped", "报废");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    BookStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
