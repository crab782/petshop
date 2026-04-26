package com.petshop.orderhub.enums;

/**
 * 发票状态枚举
 */
public enum InvoiceStatus {
    
    /**
     * 待处理
     * 发票申请已提交，等待处理
     */
    PENDING("PENDING", "待处理"),
    
    /**
     * 审核通过
     * 发票申请已审核通过
     */
    APPROVED("APPROVED", "审核通过"),
    
    /**
     * 已开具
     * 发票已开具
     */
    ISSUED("ISSUED", "已开具"),
    
    /**
     * 已寄出
     * 纸质发票已寄出
     */
    SENT("SENT", "已寄出"),
    
    /**
     * 已完成
     * 发票已签收或已下载
     */
    COMPLETED("COMPLETED", "已完成");
    
    private final String code;
    private final String description;
    
    InvoiceStatus(String code, String description) {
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
     * @param code 发票状态代码
     * @return 发票状态枚举
     * @throws IllegalArgumentException 如果代码无效
     */
    public static InvoiceStatus fromCode(String code) {
        for (InvoiceStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid invoice status code: " + code);
    }
    
    /**
     * 判断是否是待处理状态
     * @return true 如果是待处理状态
     */
    public boolean isPending() {
        return this == PENDING;
    }
    
    /**
     * 判断是否是处理中状态
     * @return true 如果是处理中状态
     */
    public boolean isProcessing() {
        return this == PENDING || this == APPROVED || this == ISSUED;
    }
    
    /**
     * 判断是否是已寄出状态
     * @return true 如果是已寄出状态
     */
    public boolean isSent() {
        return this == SENT;
    }
    
    /**
     * 判断是否是已完成状态
     * @return true 如果是已完成状态
     */
    public boolean isCompleted() {
        return this == COMPLETED;
    }
    
    /**
     * 判断是否是最终状态
     * @return true 如果是最终状态
     */
    public boolean isFinal() {
        return this == COMPLETED;
    }
}
