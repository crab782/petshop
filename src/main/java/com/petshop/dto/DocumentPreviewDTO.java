package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "文档预览信息")
public class DocumentPreviewDTO {

    @Schema(description = "预览 ID")
    private Long id;

    @Schema(description = "文档 ID")
    private Long documentId;

    @Schema(description = "文档类型")
    private String documentType;

    @Schema(description = "原始文件名")
    private String originalFileName;

    @Schema(description = "文件格式")
    private String fileFormat;

    @Schema(description = "文件大小(字节)")
    private Long fileSize;

    @Schema(description = "预览 URL")
    private String previewUrl;

    @Schema(description = "缩略图 URL")
    private String thumbnailUrl;

    @Schema(description = "总页数")
    private Integer totalPages;

    @Schema(description = "水印文本")
    private String watermarkText;

    @Schema(description = "是否允许下载")
    private Boolean allowDownload;

    @Schema(description = "是否允许打印")
    private Boolean allowPrint;

    @Schema(description = "转换状态")
    private String convertStatus;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "过期时间")
    private LocalDateTime expiredAt;
}
