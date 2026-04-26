package com.petshop.orderhub.enums;

/**
 * 退款状态枚举
 */
public enum RefundStatus {
    
    /**
     * 待审核
     * 退款申请已提交，等待审核
     */
    PENDING("PENDING", "待审核"),
    
    /**
     * 自动审核通过
     * 系统自动审核通过
     */
    AUTO_APPROVED("AUTO_APPROVED", "自动审核通过"),
    
    /**
     * 人工审核中
     * 需要人工介入审核
     */
    MANUAL_REVIEW("MANUAL_REVIEW", "人工审核中"),
    
    /**
     * 审核通过
     * 退款申请已审核通过
     */
    APPROVED("APPROVED", "审核通过"),
    
    /**
     * 审核拒绝
     * 退款申请已拒绝
     */
    REJECTED("REJECTED", "审核拒绝"),
    
    /**
     * 已退款
     * 退款已完成
     */
    REFUNDED("REFUNDED", "已退款");
    
    private final String code;
    private final String description;
    
    RefundStatus(String code, String description) {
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
     * @param code 退款状态代码
     * @return 退款状态枚举
     * @throws IllegalArgumentException 如果代码无效
     */
    public static RefundStatus fromCode(String code) {
        for (RefundStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid refund status code: " + code);
    }
    
    /**
     * 判断是否是待审核状态
     * @return true 如果是待审核状态
     */
    public boolean isPending() {
        return this == PENDING;
    }
    
    /**
     * 判断是否是审核中状态
     * @return true 如果是审核中状态
     */
    public boolean isReviewing() {
        return this == PENDING || this == AUTO_APPROVED || this == MANUAL_REVIEW;
    }
    
    /**
     * 判断是否是审核通过状态
     * @return true 如果是审核通过状态
     */
    public boolean isApproved() {
        return this == AUTO_APPROVED || this == APPROVED;
    }
    
    /**
     * 判断是否是审核拒绝状态
     * @return true 如果是审核拒绝状态
     */
    public boolean isRejected() {
        return this == REJECTED;
    }
    
    /**
     * 判断是否是已完成状态
     * @return true 如果是已完成状态
     */
    public boolean isRefunded() {
        return this == REFUNDED;
    }
    
    /**
     * 判断是否是最终状态
     * @return true 如果是最终状态
     */
    public boolean isFinal() {
        return this == REJECTED || this == REFUNDED;
    }
}
