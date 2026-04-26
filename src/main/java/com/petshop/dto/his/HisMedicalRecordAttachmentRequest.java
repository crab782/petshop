package com.petshop.dto.his;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import org.springframework.web.multipart.MultipartFile;

/**
 * HIS 病历附件上传请求 DTO
 */
@Data
public class HisMedicalRecordAttachmentRequest {

    /**
     * 附件类型（image-图片，video-视频，document-文档，report-检查报告）
     */
    @NotBlank(message = "附件类型不能为空")
    private String attachmentType;

    /**
     * 描述
     */
    private String description;

    /**
     * 上传的文件
     */
    private MultipartFile file;

    /**
     * 文件 URL（如果不使用文件上传，可直接提供 URL）
     */
    private String fileUrl;
}
