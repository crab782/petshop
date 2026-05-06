package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

/**
 * KYC 认证审核请求
 * 用于管理端审核 KYC 认证
 *
 * @author Petshop
 * @since 2026-05-07
 */
@Data
@Schema(description = "KYC 认证审核请求")
public class KYCReviewRequest {

    /**
     * 审核结果：approved-通过，rejected-拒绝
     */
    @Schema(description = "审核结果", required = true, 
            allowableValues = {"approved", "rejected"})
    private String status;

    /**
     * 审核备注
     */
    @Schema(description = "审核备注")
    private String reviewComment;

    /**
     * 拒绝原因（仅当审核结果为 rejected 时必填）
     */
    @Schema(description = "拒绝原因")
    private String rejectionReason;
}
