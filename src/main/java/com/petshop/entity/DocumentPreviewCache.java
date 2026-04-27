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
@TableName("document_preview_cache")
@Schema(description = "文档预览缓存")
public class DocumentPreviewCache {

    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "文档 ID")
    private Long documentId;

    @Schema(description = "文件路径")
    private String filePath;

    @Schema(description = "文件哈希值")
    private String fileHash;

    @Schema(description = "文件格式")
    private String fileFormat;

    @Schema(description = "预览服务类型")
    private String provider;

    @Schema(description = "转换后的预览文件路径")
    private String previewFilePath;

    @Schema(description = "预览 URL")
    private String previewUrl;

    @Schema(description = "缓存状态：pending/ready/failed/expired")
    private String status;

    @Schema(description = "文件页数")
    private Integer pageCount;

    @Schema(description = "文件大小（字节）")
    private Long fileSize;

    @Schema(description = "转换耗时（毫秒）")
    private Long conversionTimeMs;

    @Schema(description = "访问次数")
    private Integer accessCount;

    @Schema(description = "最后访问时间")
    private LocalDateTime lastAccessedAt;

    @Schema(description = "缓存过期时间")
    private LocalDateTime expiresAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
