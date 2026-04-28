package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "文档预览响应")
public class DocumentPreviewResponse {

    @Schema(description = "预览 ID")
    private Long previewId;

    @Schema(description = "文档 ID")
    private Long documentId;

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

    @Schema(description = "是否允许下载")
    private Boolean allowDownload;

    @Schema(description = "是否允许打印")
    private Boolean allowPrint;

    @Schema(description = "过期时间")
    private LocalDateTime expiredAt;

    @Schema(description = "预览令牌")
    private String previewToken;

    @Schema(description = "缩略图列表")
    private List<ThumbnailInfo> thumbnails;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ThumbnailInfo {
        @Schema(description = "页码")
        private Integer pageNumber;

        @Schema(description = "缩略图 URL")
        private String thumbnailUrl;

        @Schema(description = "分辨率")
        private String resolution;

        @Schema(description = "宽度")
        private Integer width;

        @Schema(description = "高度")
        private Integer height;
    }
}
