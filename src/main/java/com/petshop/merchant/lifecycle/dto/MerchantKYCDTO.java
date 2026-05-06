package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 商户 KYC 认证数据传输对象
 * 用于前后端数据交互
 *
 * @author Petshop
 * @since 2026-05-07
 */
@Data
@Schema(description = "商户 KYC 认证数据传输对象")
public class MerchantKYCDTO {

    /**
     * 主键 ID
     */
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 商户 ID
     */
    @Schema(description = "商户 ID")
    private Integer merchantId;

    /**
     * KYC 类型：legal-法人认证，operator-运营管理员认证，vet-兽医认证
     */
    @Schema(description = "KYC 类型")
    private String kycType;

    /**
     * 法人姓名
     */
    @Schema(description = "法人姓名")
    private String legalName;

    /**
     * 身份证号码（脱敏显示）
     */
    @Schema(description = "身份证号码（脱敏）")
    private String idCardNumber;

    /**
     * 身份证正面照片 URL
     */
    @Schema(description = "身份证正面照片 URL")
    private String idCardFront;

    /**
     * 身份证反面照片 URL
     */
    @Schema(description = "身份证反面照片 URL")
    private String idCardBack;

    /**
     * 人脸照片 URL
     */
    @Schema(description = "人脸照片 URL")
    private String facePhoto;

    /**
     * 银行名称
     */
    @Schema(description = "银行名称")
    private String bankName;

    /**
     * 银行账号（脱敏显示）
     */
    @Schema(description = "银行账号（脱敏）")
    private String bankAccount;

    /**
     * 银行账户名称
     */
    @Schema(description = "银行账户名称")
    private String bankAccountName;

    /**
     * 认证状态：pending-待审核，approved-已通过，rejected-已拒绝
     */
    @Schema(description = "认证状态")
    private String status;

    /**
     * 状态文本描述
     */
    @Schema(description = "状态文本")
    private String statusText;

    /**
     * 提交时间
     */
    @Schema(description = "提交时间")
    private LocalDateTime submissionTime;

    /**
     * 审核时间
     */
    @Schema(description = "审核时间")
    private LocalDateTime reviewTime;

    /**
     * 审核人 ID
     */
    @Schema(description = "审核人 ID")
    private Integer reviewerId;

    /**
     * 审核备注
     */
    @Schema(description = "审核备注")
    private String reviewComment;

    /**
     * 拒绝原因
     */
    @Schema(description = "拒绝原因")
    private String rejectionReason;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdTime;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedTime;
}
