package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 资产类型枚举
 */
@Getter
public enum AssetType {
    /**
     * 办公设备
     */
    OFFICE_EQUIPMENT("office_equipment", "办公设备"),
    
    /**
     * 电子产品
     */
    ELECTRONICS("electronics", "电子产品"),
    
    /**
     * 办公家具
     */
    OFFICE_FURNITURE("office_furniture", "办公家具"),
    
    /**
     * 交通工具
     */
    VEHICLE("vehicle", "交通工具"),
    
    /**
     * 机械设备
     */
    MACHINERY("machinery", "机械设备"),
    
    /**
     * 仪器仪表
     */
    INSTRUMENT("instrument", "仪器仪表"),
    
    /**
     * 图书资料
     */
    BOOK("book", "图书资料"),
    
    /**
     * 软件
     */
    SOFTWARE("software", "软件"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    AssetType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
