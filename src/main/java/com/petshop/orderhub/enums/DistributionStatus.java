package com.petshop.orderhub.enums;

/**
 * 分账状态枚举
 */
public enum DistributionStatus {
    
    /**
     * 待分账
     * 订单等待分账处理
     */
    PENDING("PENDING", "待分账"),
    
    /**
     * 已计算
     * 分账金额已计算完成，等待执行分账
     */
    CALCULATED("CALCULATED", "已计算"),
    
    /**
     * 已分账
     * 分账已完成
     */
    DISTRIBUTED("DISTRIBUTED", "已分账"),
    
    /**
     * 分账失败
     * 分账处理失败
     */
    FAILED("FAILED", "分账失败");
    
    private final String code;
    private final String description;
    
    DistributionStatus(String code, String description) {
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
     * @param code 分账状态代码
     * @return 分账状态枚举
     * @throws IllegalArgumentException 如果代码无效
     */
    public static DistributionStatus fromCode(String code) {
        for (DistributionStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid distribution status code: " + code);
    }
    
    /**
     * 判断是否是待处理状态
     * @return true 如果是待处理状态
     */
    public boolean isPending() {
        return this == PENDING;
    }
    
    /**
     * 判断是否是已计算状态
     * @return true 如果是已计算状态
     */
    public boolean isCalculated() {
        return this == CALCULATED;
    }
    
    /**
     * 判断是否是已完成状态
     * @return true 如果是已完成状态
     */
    public boolean isDistributed() {
        return this == DISTRIBUTED;
    }
    
    /**
     * 判断是否是失败状态
     * @return true 如果是失败状态
     */
    public boolean isFailed() {
        return this == FAILED;
    }
    
    /**
     * 判断是否是最终状态
     * @return true 如果是最终状态
     */
    public boolean isFinal() {
        return this == DISTRIBUTED || this == FAILED;
    }
}
