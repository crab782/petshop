package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

/**
 * 商户 KYC 认证提交请求
 * 用于提交 KYC 认证申请
 *
 * @author Petshop
 * @since 2026-05-07
 */
@Data
@Schema(description = "商户 KYC 认证提交请求")
public class MerchantKYCRequest {

    /**
     * 商户 ID
     */
    @Schema(description = "商户 ID", required = true)
    private Integer merchantId;

    /**
     * KYC 类型：legal-法人认证，operator-运营管理员认证，vet-兽医认证
     */
    @Schema(description = "KYC 类型", required = true, 
            allowableValues = {"legal", "operator", "vet"})
    private String kycType;

    /**
     * 法人姓名
     */
    @Schema(description = "法人姓名", required = true)
    private String legalName;

    /**
     * 身份证号码
     */
    @Schema(description = "身份证号码", required = true)
    private String idCardNumber;

    /**
     * 身份证正面照片 URL
     */
    @Schema(description = "身份证正面照片 URL", required = true)
    private String idCardFront;

    /**
     * 身份证反面照片 URL
     */
    @Schema(description = "身份证反面照片 URL", required = true)
    private String idCardBack;

    /**
     * 人脸照片 URL
     */
    @Schema(description = "人脸照片 URL", required = true)
    private String facePhoto;

    /**
     * 银行名称
     */
    @Schema(description = "银行名称", required = true)
    private String bankName;

    /**
     * 银行账号
     */
    @Schema(description = "银行账号", required = true)
    private String bankAccount;

    /**
     * 银行账户名称
     */
    @Schema(description = "银行账户名称", required = true)
    private String bankAccountName;
}
