package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 统一订单 DTO
 * 支持预约单、商品单、混合单三种订单类型
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderUnifiedDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 订单 ID
     */
    private Integer id;

    /**
     * 订单号
     */
    private String orderNo;

    /**
     * 订单类型 (APPOINTMENT/PRODUCT/MIXED)
     */
    private String orderType;

    /**
     * 用户 ID
     */
    private Integer userId;

    /**
     * 用户名称
     */
    private String userName;

    /**
     * 商家 ID
     */
    private Integer merchantId;

    /**
     * 商家名称
     */
    private String merchantName;

    /**
     * 订单总金额
     */
    private BigDecimal totalAmount;

    /**
     * 订单状态
     * PENDING_PAYMENT: 待支付
     * PAID: 已支付
     * IN_ESCROW: 托管中
     * COMPLETED: 已完成
     * DISTRIBUTED: 已分账
     * CANCELLED: 已取消
     * REFUNDED: 已退款
     */
    private String status;

    /**
     * 支付方式
     */
    private String paymentMethod;

    /**
     * 托管状态 (NONE/FROZEN/RELEASED)
     */
    private String escrowStatus;

    /**
     * 分账状态 (PENDING/CALCULATED/DISTRIBUTED/FAILED)
     */
    private String distributionStatus;

    /**
     * 支付交易流水号
     */
    private String transactionId;

    /**
     * 支付时间
     */
    private LocalDateTime paidAt;

    /**
     * 完成时间
     */
    private LocalDateTime completedAt;

    /**
     * 取消时间
     */
    private LocalDateTime cancelledAt;

    /**
     * 订单备注
     */
    private String remark;

    /**
     * 订单项列表
     */
    private List<OrderItemDTO> items;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
