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
 * 退款申请 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefundApplicationDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 退款申请 ID
     */
    private Integer id;

    /**
     * 退款申请单号
     */
    private String refundNo;

    /**
     * 订单 ID
     */
    private Integer orderId;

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
     * 退款类型 (FULL/PARTIAL)
     */
    private String refundType;

    /**
     * 退款原因类型
     */
    private String reasonType;

    /**
     * 退款原因说明
     */
    private String reasonDescription;

    /**
     * 退款金额
     */
    private BigDecimal refundAmount;

    /**
     * 订单总金额
     */
    private BigDecimal orderTotalAmount;

    /**
     * 退款说明
     */
    private String refundNote;

    /**
     * 证据图片 URL 列表
     */
    private List<String> evidenceImages;

    /**
     * 是否需要退货
     */
    private Boolean requiresReturn;

    /**
     * 退货物流信息
     */
    private RefundApplicationRequest.ReturnLogisticsInfo returnLogistics;

    /**
     * 退款状态 (PENDING/AUTO_APPROVED/MANUAL_REVIEW/APPROVED/REJECTED/REFUNDED)
     */
    private String refundStatus;

    /**
     * 审核人 ID
     */
    private Integer reviewerId;

    /**
     * 审核人名称
     */
    private String reviewerName;

    /**
     * 审核意见
     */
    private String reviewComment;

    /**
     * 审核时间
     */
    private LocalDateTime reviewedAt;

    /**
     * 退款时间
     */
    private LocalDateTime refundedAt;

    /**
     * 退款交易流水号
     */
    private String refundTransactionId;

    /**
     * 退款方式 (ORIGINAL/BALANCE)
     */
    private String refundMethod;

    /**
     * 申请人 ID
     */
    private Integer applicantId;

    /**
     * 申请人类型 (USER/MERCHANT)
     */
    private String applicantType;

    /**
     * 订单项退款明细
     */
    private List<RefundApplicationRequest.OrderItemRefundDTO> itemRefunds;

    /**
     * 拒绝原因
     */
    private String rejectionReason;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
