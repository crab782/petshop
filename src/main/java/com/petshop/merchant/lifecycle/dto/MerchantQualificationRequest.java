package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;
import java.time.LocalDate;

/**
 * 商户资质请求 DTO
 * 
 * 用于商户上传/提交资质时的请求参数。
 */
@Data
public class MerchantQualificationRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 商户 ID
     */
    @NotNull(message = "商户 ID 不能为空")
    private Long merchantId;

    /**
     * 资质类型
     */
    @NotBlank(message = "资质类型不能为空")
    private String qualificationType;

    /**
     * 资质名称
     */
    @NotBlank(message = "资质名称不能为空")
    private String qualificationName;

    /**
     * 资质文件 URL
     */
    @NotBlank(message = "资质文件 URL 不能为空")
    private String fileUrl;

    /**
     * 发证日期
     */
    private LocalDate issueDate;

    /**
     * 有效期至
     */
    private LocalDate expiryDate;

    /**
     * OCR 识别数据（JSON格式，可选）
     */
    private String ocrData;
}
