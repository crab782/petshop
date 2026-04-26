package com.petshop.orderhub.enums;

/**
 * 托管状态枚举
 */
public enum EscrowStatus {
    
    /**
     * 无托管
     * 订单不涉及资金托管
     */
    NONE("NONE", "无托管"),
    
    /**
     * 已冻结
     * 资金已冻结在托管账户中
     */
    FROZEN("FROZEN", "已冻结"),
    
    /**
     * 已释放
     * 资金已从托管账户释放
     */
    RELEASED("RELEASED", "已释放");
    
    private final String code;
    private final String description;
    
    EscrowStatus(String code, String description) {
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
     * @param code 托管状态代码
     * @return 托管状态枚举
     * @throws IllegalArgumentException 如果代码无效
     */
    public static EscrowStatus fromCode(String code) {
        for (EscrowStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid escrow status code: " + code);
    }
    
    /**
     * 判断是否是冻结状态
     * @return true 如果是冻结状态
     */
    public boolean isFrozen() {
        return this == FROZEN;
    }
    
    /**
     * 判断是否是已释放状态
     * @return true 如果是已释放状态
     */
    public boolean isReleased() {
        return this == RELEASED;
    }
    
    /**
     * 判断是否有托管
     * @return true 如果有托管
     */
    public boolean hasEscrow() {
        return this != NONE;
    }
}
