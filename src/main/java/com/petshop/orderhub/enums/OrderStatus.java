package com.petshop.orderhub.enums;

/**
 * 订单状态枚举
 */
public enum OrderStatus {
    
    /**
     * 待支付
     * 订单已创建，等待用户支付
     */
    PENDING_PAYMENT("PENDING_PAYMENT", "待支付"),
    
    /**
     * 已支付
     * 用户已完成支付，资金进入托管账户
     */
    PAID("PAID", "已支付"),
    
    /**
     * 托管中
     * 资金在托管账户中，等待服务完成或确认收货
     */
    IN_ESCROW("IN_ESCROW", "托管中"),
    
    /**
     * 已完成
     * 服务已完成或商品已确认收货
     */
    COMPLETED("COMPLETED", "已完成"),
    
    /**
     * 已分账
     * 订单金额已完成分账
     */
    DISTRIBUTED("DISTRIBUTED", "已分账"),
    
    /**
     * 已取消
     * 订单已被取消
     */
    CANCELLED("CANCELLED", "已取消"),
    
    /**
     * 已退款
     * 订单已退款
     */
    REFUNDED("REFUNDED", "已退款");
    
    private final String code;
    private final String description;
    
    OrderStatus(String code, String description) {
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
     * @param code 订单状态代码
     * @return 订单状态枚举
     * @throws IllegalArgumentException 如果代码无效
     */
    public static OrderStatus fromCode(String code) {
        for (OrderStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid order status code: " + code);
    }
    
    /**
     * 判断是否是待支付状态
     * @return true 如果是待支付状态
     */
    public boolean isPendingPayment() {
        return this == PENDING_PAYMENT;
    }
    
    /**
     * 判断是否是已支付状态
     * @return true 如果是已支付状态
     */
    public boolean isPaid() {
        return this == PAID || this == IN_ESCROW;
    }
    
    /**
     * 判断是否是进行中状态
     * @return true 如果是进行中状态
     */
    public boolean isInProgress() {
        return this == PAID || this == IN_ESCROW;
    }
    
    /**
     * 判断是否是完成状态
     * @return true 如果是完成状态
     */
    public boolean isCompleted() {
        return this == COMPLETED || this == DISTRIBUTED;
    }
    
    /**
     * 判断是否是取消状态
     * @return true 如果是取消状态
     */
    public boolean isCancelled() {
        return this == CANCELLED;
    }
    
    /**
     * 判断是否是退款状态
     * @return true 如果是退款状态
     */
    public boolean isRefunded() {
        return this == REFUNDED;
    }
    
    /**
     * 判断是否是最终状态
     * @return true 如果是最终状态 (不能再次变更)
     */
    public boolean isFinal() {
        return this == COMPLETED || this == DISTRIBUTED || 
               this == CANCELLED || this == REFUNDED;
    }
}
