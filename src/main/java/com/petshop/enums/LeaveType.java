package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 请假类型枚举
 */
@Getter
public enum LeaveType {
    /**
     * 事假
     */
    PERSONAL("personal", "事假"),
    
    /**
     * 病假
     */
    SICK("sick", "病假"),
    
    /**
     * 年假
     */
    ANNUAL("annual", "年假"),
    
    /**
     * 调休假
     */
    COMPENSATORY("compensatory", "调休假"),
    
    /**
     * 婚假
     */
    MARRIAGE("marriage", "婚假"),
    
    /**
     * 产假
     */
    MATERNITY("maternity", "产假"),
    
    /**
     * 陪产假
     */
    PATERNITY("paternity", "陪产假"),
    
    /**
     * 丧假
     */
    BEREAVEMENT("bereavement", "丧假"),
    
    /**
     * 工伤假
     */
    WORK_INJURY("work_injury", "工伤假"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    LeaveType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
