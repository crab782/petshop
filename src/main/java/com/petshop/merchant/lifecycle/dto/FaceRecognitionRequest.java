package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

/**
 * 人脸识别请求
 * 用于进行人脸识别比对
 *
 * @author Petshop
 * @since 2026-05-07
 */
@Data
@Schema(description = "人脸识别请求")
public class FaceRecognitionRequest {

    /**
     * 人脸照片 Base64 编码或 URL
     */
    @Schema(description = "人脸照片 Base64 编码或 URL", required = true)
    private String facePhoto;

    /**
     * 身份证照片 Base64 编码或 URL（用于比对）
     */
    @Schema(description = "身份证照片 Base64 编码或 URL", required = true)
    private String idCardPhoto;
}
