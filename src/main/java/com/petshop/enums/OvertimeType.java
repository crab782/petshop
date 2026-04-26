package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 加班类型枚举
 */
@Getter
public enum OvertimeType {
    /**
     * 工作日加班
     */
    WORKDAY("workday", "工作日加班"),
    
    /**
     * 周末加班
     */
    WEEKEND("weekend", "周末加班"),
    
    /**
     * 法定节假日加班
     */
    HOLIDAY("holiday", "法定节假日加班"),
    
    /**
     * 临时加班
     */
    TEMPORARY("temporary", "临时加班"),
    
    /**
     * 项目加班
     */
    PROJECT("project", "项目加班");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    OvertimeType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
