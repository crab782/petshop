package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 车辆状态枚举
 */
@Getter
public enum VehicleStatus {
    /**
     * 可用
     */
    AVAILABLE("available", "可用"),
    
    /**
     * 使用中
     */
    IN_USE("in_use", "使用中"),
    
    /**
     * 维修中
     */
    MAINTENANCE("maintenance", "维修中"),
    
    /**
     * 保养中
     */
    SERVICING("servicing", "保养中"),
    
    /**
     * 已预订
     */
    RESERVED("reserved", "已预订"),
    
    /**
     * 停用
     */
    DISABLED("disabled", "停用");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    VehicleStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
