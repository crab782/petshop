package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 车辆类型枚举
 */
@Getter
public enum VehicleType {
    /**
     * 小轿车
     */
    CAR("car", "小轿车"),
    
    /**
     * SUV
     */
    SUV("suv", "SUV"),
    
    /**
     * 商务车
     */
    BUSINESS_CAR("business_car", "商务车"),
    
    /**
     * 面包车
     */
    VAN("van", "面包车"),
    
    /**
     * 客车
     */
    BUS("bus", "客车"),
    
    /**
     * 货车
     */
    TRUCK("truck", "货车"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    VehicleType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
