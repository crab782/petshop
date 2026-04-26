package com.petshop.finance.dto;

import lombok.Data;

import java.math.BigDecimal;

/**
 * 创建分期订单请求DTO
 */
@Data
public class CreateInstallmentOrderRequest {

    /**
     * 商品订单ID（可选）
     */
    private Integer productOrderId;

    /**
     * 预约ID（可选）
     */
    private Integer appointmentId;

    /**
     * 分期方案ID
     */
    private Integer planId;

    /**
     * 总金额
     */
    private BigDecimal totalAmount;

    /**
     * 首付款（可选）
     */
    private BigDecimal downPayment;

    /**
     * 分期期数
     */
    private Integer periods;
}
