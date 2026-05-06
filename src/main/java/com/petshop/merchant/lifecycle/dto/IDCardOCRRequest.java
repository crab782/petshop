package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

/**
 * 身份证 OCR 识别请求
 * 用于上传身份证图片并识别文字信息
 *
 * @author Petshop
 * @since 2026-05-07
 */
@Data
@Schema(description = "身份证 OCR 识别请求")
public class IDCardOCRRequest {

    /**
     * 身份证正面图片 Base64 编码或 URL
     */
    @Schema(description = "身份证正面图片 Base64 编码或 URL", required = true)
    private String idCardFront;

    /**
     * 身份证反面图片 Base64 编码或 URL
     */
    @Schema(description = "身份证反面图片 Base64 编码或 URL", required = true)
    private String idCardBack;
}
