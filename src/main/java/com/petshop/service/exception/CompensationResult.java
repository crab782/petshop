package com.petshop.service.exception;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * 补偿结果
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CompensationResult {
    
    /**
     * 是否补偿成功
     */
    private Boolean success;
    
    /**
     * 补偿消息
     */
    private String message;
    
    /**
     * 补偿类型：NONE-无补偿，COUPON-优惠券，REFUND-退款，POINTS-积分，CASH-现金，OTHER-其他
     */
    private String compensationType;
    
    /**
     * 补偿金额
     */
    private BigDecimal compensationAmount;
    
    /**
     * 补偿积分
     */
    private Integer compensationPoints;
    
    /**
     * 优惠券 ID
     */
    private Long couponId;
    
    /**
     * 退款单号
     */
    private String refundNo;
    
    /**
     * 补偿说明
     */
    private String compensationRemark;
    
    public String getCompensationRemark() {
        return compensationRemark;
    }
    
    public void setSuccess(Boolean success) {
        this.success = success;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public void setCompensationType(String compensationType) {
        this.compensationType = compensationType;
    }
    
    public void setCompensationAmount(BigDecimal compensationAmount) {
        this.compensationAmount = compensationAmount;
    }
    
    /**
     * 创建成功结果
     */
    public static CompensationResult success(String compensationType, 
                                             BigDecimal amount, 
                                             String message) {
        CompensationResult result = new CompensationResult();
        result.setSuccess(true);
        result.setCompensationType(compensationType);
        result.setCompensationAmount(amount);
        result.setMessage(message);
        return result;
    }
    
    /**
     * 创建失败结果
     */
    public static CompensationResult failure(String message) {
        CompensationResult result = new CompensationResult();
        result.setSuccess(false);
        result.setMessage(message);
        return result;
    }
}
