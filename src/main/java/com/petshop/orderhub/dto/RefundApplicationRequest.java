package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

/**
 * 退款申请请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefundApplicationRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 订单 ID
     */
    private Integer orderId;

    /**
     * 订单号
     */
    private String orderNo;

    /**
     * 退款类型 (FULL/PARTIAL)
     */
    private String refundType;

    /**
     * 退款原因类型 (QUALITY/NOT_RECEIVED/NOT_AS_DESCRIBED/OTHER)
     */
    private String reasonType;

    /**
     * 退款原因说明
     */
    private String reasonDescription;

    /**
     * 退款金额 (部分退款时必填)
     */
    private BigDecimal refundAmount;

    /**
     * 退款说明
     */
    private String refundNote;

    /**
     * 证据图片 URL 列表
     */
    private List<String> evidenceImages;

    /**
     * 是否需要退货 (true: 需要退货，false: 仅退款)
     */
    private Boolean requiresReturn;

    /**
     * 退货物流信息 (需要退货时填写)
     */
    private ReturnLogisticsInfo returnLogistics;

    /**
     * 申请人 ID
     */
    private Integer applicantId;

    /**
     * 申请人类型 (USER/MERCHANT)
     */
    private String applicantType;

    /**
     * 期望退款方式 (ORIGINAL/BALANCE)
     */
    private String expectedRefundMethod;

    /**
     * 退款到原支付方式的账号信息
     */
    private String refundAccountInfo;

    /**
     * 订单项退款明细 (部分退款时填写)
     */
    private List<OrderItemRefundDTO> itemRefunds;

    /**
     * 订单项退款明细 DTO
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderItemRefundDTO implements Serializable {

        private static final long serialVersionUID = 1L;

        /**
         * 订单项 ID
         */
        private Integer orderItemId;

        /**
         * 退款数量
         */
        private Integer refundQuantity;

        /**
         * 退款金额
         */
        private BigDecimal refundAmount;

        /**
         * 退款原因
         */
        private String reason;
    }

    /**
     * 退货物流信息 DTO
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReturnLogisticsInfo implements Serializable {

        private static final long serialVersionUID = 1L;

        /**
         * 物流公司
         */
        private String logisticsCompany;

        /**
         * 物流单号
         */
        private String trackingNumber;

        /**
         * 退货人姓名
         */
        private String senderName;

        /**
         * 退货人电话
         */
        private String senderPhone;

        /**
         * 退货地址
         */
        private String returnAddress;
    }
}
