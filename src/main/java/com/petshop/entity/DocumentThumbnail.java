package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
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
@TableName("document_thumbnail")
@Schema(description = "文档缩略图")
public class DocumentThumbnail {

    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "预览 ID")
    private Long previewId;

    @Schema(description = "文档 ID")
    private Long documentId;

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

    @Schema(description = "文件大小(字节)")
    private Long fileSize;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
