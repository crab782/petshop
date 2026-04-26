package com.petshop.orderhub.enums;

/**
 * 订单类型枚举
 */
public enum OrderType {
    
    /**
     * 预约单
     */
    APPOINTMENT("APPOINTMENT", "预约单"),
    
    /**
     * 商品单
     */
    PRODUCT("PRODUCT", "商品单"),
    
    /**
     * 混合单 (同时包含预约服务和商品)
     */
    MIXED("MIXED", "混合单");
    
    private final String code;
    private final String description;
    
    OrderType(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public String getCode() {
        return code;
    }
    
    public String getDescription() {
        return description;
    }
    
    /**
     * 根据代码获取枚举值
     * @param code 订单类型代码
     * @return 订单类型枚举
     * @throws IllegalArgumentException 如果代码无效
     */
    public static OrderType fromCode(String code) {
        for (OrderType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Invalid order type code: " + code);
    }
    
    /**
     * 判断是否是预约单
     * @return true 如果是预约单
     */
    public boolean isAppointment() {
        return this == APPOINTMENT;
    }
    
    /**
     * 判断是否是商品单
     * @return true 如果是商品单
     */
    public boolean isProduct() {
        return this == PRODUCT;
    }
    
    /**
     * 判断是否是混合单
     * @return true 如果是混合单
     */
    public boolean isMixed() {
        return this == MIXED;
    }
}
