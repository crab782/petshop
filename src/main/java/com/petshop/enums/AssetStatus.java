package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 资产状态枚举
 */
@Getter
public enum AssetStatus {
    /**
     * 闲置
     */
    IDLE("idle", "闲置"),
    
    /**
     * 使用中
     */
    IN_USE("in_use", "使用中"),
    
    /**
     * 维修中
     */
    MAINTENANCE("maintenance", "维修中"),
    
    /**
     * 报废
     */
    SCRAPPED("scrapped", "报废"),
    
    /**
     * 丢失
     */
    LOST("lost", "丢失"),
    
    /**
     * 借出
     */
    BORROWED("borrowed", "借出");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    AssetStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
