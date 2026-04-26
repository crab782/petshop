package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 报销类型枚举
 */
@Getter
public enum ReimbursementType {
    /**
     * 差旅费
     */
    TRAVEL("travel", "差旅费"),
    
    /**
     * 交通费
     */
    TRANSPORTATION("transportation", "交通费"),
    
    /**
     * 招待费
     */
    ENTERTAINMENT("entertainment", "招待费"),
    
    /**
     * 办公用品费
     */
    OFFICE_SUPPLIES("office_supplies", "办公用品费"),
    
    /**
     * 通讯费
     */
    COMMUNICATION("communication", "通讯费"),
    
    /**
     * 培训费
     */
    TRAINING("training", "培训费"),
    
    /**
     * 会议费
     */
    MEETING("meeting", "会议费"),
    
    /**
     * 房租费
     */
    RENT("rent", "房租费"),
    
    /**
     * 水电费
     */
    UTILITIES("utilities", "水电费"),
    
    /**
     * 维修费
     */
    MAINTENANCE("maintenance", "维修费"),
    
    /**
     * 广告费
     */
    ADVERTISING("advertising", "广告费"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    ReimbursementType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
