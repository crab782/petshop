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
@TableName("document_preview_record")
@Schema(description = "文档预览记录")
public class DocumentPreviewRecord {

    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "文档 ID")
    private Long documentId;

    @Schema(description = "文档标题")
    private String documentTitle;

    @Schema(description = "文件名")
    private String fileName;

    @Schema(description = "文件路径")
    private String filePath;

    @Schema(description = "文件格式")
    private String fileFormat;

    @Schema(description = "文件大小（字节）")
    private Long fileSize;

    @Schema(description = "预览用户 ID")
    private Long userId;

    @Schema(description = "预览用户名")
    private String userName;

    @Schema(description = "用户类型：admin/merchant/user")
    private String userType;

    @Schema(description = "预览令牌")
    private String previewToken;

    @Schema(description = "预览 URL")
    private String previewUrl;

    @Schema(description = "水印文本")
    private String watermarkText;

    @Schema(description = "IP 地址")
    private String ipAddress;

    @Schema(description = "用户代理")
    private String userAgent;

    @Schema(description = "预览状态：pending/success/failed")
    private String status;

    @Schema(description = "错误信息")
    private String errorMessage;

    @Schema(description = "预览开始时间")
    private LocalDateTime previewStartedAt;

    @Schema(description = "预览结束时间")
    private LocalDateTime previewEndedAt;

    @Schema(description = "预览时长（秒）")
    private Integer durationSeconds;

    @Schema(description = "令牌过期时间")
    private LocalDateTime tokenExpiresAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
