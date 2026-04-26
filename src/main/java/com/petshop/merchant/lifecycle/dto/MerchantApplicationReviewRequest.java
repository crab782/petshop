package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import java.io.Serializable;

/**
 * 商户入驻审核请求 DTO
 * 用于接收商户入驻审核的操作数据
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Data
public class MerchantApplicationReviewRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 申请 ID
     */
    private Integer applicationId;

    /**
     * 审核状态：approved-通过，rejected-拒绝
     */
    private String status;

    /**
     * 驳回原因（审核拒绝时必填）
     */
    private String rejectionReason;
}
