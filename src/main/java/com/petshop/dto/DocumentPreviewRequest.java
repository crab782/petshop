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
@Schema(description = "文档预览请求")
public class DocumentPreviewRequest {

    @Schema(description = "文档 ID")
    private Long documentId;

    @Schema(description = "文档类型")
    private String documentType;

    @Schema(description = "文件路径")
    private String filePath;

    @Schema(description = "原始文件名")
    private String originalFileName;

    @Schema(description = "水印文本")
    private String watermarkText;

    @Schema(description = "水印图片 URL")
    private String watermarkImageUrl;

    @Schema(description = "水印位置: center, top-left, top-right, bottom-left, bottom-right, tile")
    private String watermarkPosition;

    @Schema(description = "水印透明度(0-100)")
    private Integer watermarkOpacity;

    @Schema(description = "是否允许下载")
    private Boolean allowDownload;

    @Schema(description = "是否允许打印")
    private Boolean allowPrint;

    @Schema(description = "预览链接有效期(分钟)")
    private Integer expireMinutes;

    @Schema(description = "是否生成缩略图")
    private Boolean generateThumbnail;

    @Schema(description = "缩略图分辨率列表: small, medium, large")
    private String[] thumbnailResolutions;
}
