package com.petshop.orderhub.enums;

/**
 * 发票类型枚举
 */
public enum InvoiceType {
    
    /**
     * 电子普通发票
     */
    ELECTRONIC_NORMAL("ELECTRONIC_NORMAL", "电子普通发票"),
    
    /**
     * 电子专用发票
     */
    ELECTRONIC_SPECIAL("ELECTRONIC_SPECIAL", "电子专用发票"),
    
    /**
     * 纸质发票
     */
    PAPER("PAPER", "纸质发票");
    
    private final String code;
    private final String description;
    
    InvoiceType(String code, String description) {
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
     * @param code 发票类型代码
     * @return 发票类型枚举
     * @throws IllegalArgumentException 如果代码无效
     */
    public static InvoiceType fromCode(String code) {
        for (InvoiceType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Invalid invoice type code: " + code);
    }
    
    /**
     * 判断是否是电子发票
     * @return true 如果是电子发票
     */
    public boolean isElectronic() {
        return this == ELECTRONIC_NORMAL || this == ELECTRONIC_SPECIAL;
    }
    
    /**
     * 判断是否是专用发票
     * @return true 如果是专用发票
     */
    public boolean isSpecial() {
        return this == ELECTRONIC_SPECIAL;
    }
    
    /**
     * 判断是否是纸质发票
     * @return true 如果是纸质发票
     */
    public boolean isPaper() {
        return this == PAPER;
    }
    
    /**
     * 判断是否是普通发票
     * @return true 如果是普通发票
     */
    public boolean isNormal() {
        return this == ELECTRONIC_NORMAL;
    }
}
