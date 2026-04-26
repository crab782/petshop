package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.util.List;

/**
 * 创建订单请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateOrderRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 订单类型 (APPOINTMENT/PRODUCT/MIXED)
     */
    private String orderType;

    /**
     * 商家 ID
     */
    private Integer merchantId;

    /**
     * 订单项列表
     */
    private List<OrderItemRequest> items;

    /**
     * 支付方式
     */
    private String paymentMethod;

    /**
     * 订单备注
     */
    private String remark;

    /**
     * 预约时间 (仅预约单有效)
     */
    private String appointmentTime;

    /**
     * 宠物 ID (仅预约单有效)
     */
    private Integer petId;

    /**
     * 收货地址 (仅商品单有效)
     */
    private String shippingAddress;

    /**
     * 收货人姓名 (仅商品单有效)
     */
    private String receiverName;

    /**
     * 收货人电话 (仅商品单有效)
     */
    private String receiverPhone;

    /**
     * 配送方式 (仅商品单有效)
     */
    private String deliveryMethod;

    /**
     * 优惠券 ID (可选)
     */
    private Integer couponId;

    /**
     * 使用积分 (可选)
     */
    private Integer pointsToUse;

    /**
     * 特殊要求
     */
    private String specialRequirements;

    /**
     * 是否需要发票
     */
    private Boolean needsInvoice;

    /**
     * 订单项请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderItemRequest implements Serializable {

        private static final long serialVersionUID = 1L;

        /**
         * 商品/服务 ID
         */
        private Integer itemId;

        /**
         * 商品/服务类型 (PRODUCT/SERVICE)
         */
        private String itemType;

        /**
         * 数量
         */
        private Integer quantity;

        /**
         * 宠物 ID (仅服务项有效)
         */
        private Integer petId;

        /**
         * 预约时间 (仅服务项有效)
         */
        private String appointmentTime;

        /**
         * 商品规格 (仅商品项有效)
         */
        private String specification;
    }
}
