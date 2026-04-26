package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;

/**
 * 退款审核请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefundReviewRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 退款申请 ID
     */
    private Integer refundId;

    /**
     * 审核操作 (APPROVE/REJECT)
     */
    private String reviewAction;

    /**
     * 审核意见
     */
    private String reviewComment;

    /**
     * 拒绝原因 (审核拒绝时必填)
     */
    private String rejectionReason;

    /**
     * 审核人 ID
     */
    private Integer reviewerId;

    /**
     * 审核人类型 (SYSTEM/MERCHANT/PLATFORM)
     */
    private String reviewerType;

    /**
     * 实际退款金额 (可与申请金额不同)
     */
    private java.math.BigDecimal actualRefundAmount;

    /**
     * 退款方式 (ORIGINAL/BALANCE)
     */
    private String refundMethod;

    /**
     * 是否需要退货 (审核时可修改)
     */
    private Boolean requiresReturn;

    /**
     * 退货地址 (需要退货时填写)
     */
    private String returnAddress;

    /**
     * 退货收货人
     */
    private String returnReceiver;

    /**
     * 退货收货电话
     */
    private String returnPhone;
}
