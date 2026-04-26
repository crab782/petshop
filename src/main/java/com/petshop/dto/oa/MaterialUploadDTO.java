package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 资料上传 DTO（用于上传请求）
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "资料上传 DTO")
public class MaterialUploadDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "资料标题")
    @NotBlank(message = "资料标题不能为空")
    private String title;

    @Schema(description = "资料描述")
    private String description;

    @Schema(description = "资料分类 ID")
    @NotNull(message = "资料分类不能为空")
    private Integer categoryId;

    @Schema(description = "资料分类名称")
    private String categoryName;

    @Schema(description = "资料标签（逗号分隔）")
    private String tags;

    @Schema(description = "文件 URL")
    @NotBlank(message = "文件 URL 不能为空")
    private String fileUrl;

    @Schema(description = "文件原始名称")
    @NotBlank(message = "文件原始名称不能为空")
    private String originalFileName;

    @Schema(description = "文件类型（pdf/doc/xls/ppt/zip/mp4 等）")
    @NotBlank(message = "文件类型不能为空")
    private String fileType;

    @Schema(description = "文件大小（字节）")
    @NotNull(message = "文件大小不能为空")
    private Long fileSize;

    @Schema(description = "文件大小（格式化后，如：1.5MB）")
    private String formattedFileSize;

    @Schema(description = "文件 MD5 值（用于去重）")
    private String fileMd5;

    @Schema(description = "上传人 ID")
    private Integer uploaderId;

    @Schema(description = "上传人姓名")
    private String uploaderName;

    @Schema(description = "上传人部门")
    private String department;

    @Schema(description = "上传人岗位")
    private String position;

    @Schema(description = "是否公开（0-私有 1-部门可见 2-全公司可见）")
    @Builder.Default
    private Integer visibility = 1;

    @Schema(description = "是否允许下载")
    @Builder.Default
    private Boolean allowDownload = true;

    @Schema(description = "是否允许预览")
    @Builder.Default
    private Boolean allowPreview = true;

    @Schema(description = "下载次数")
    @Builder.Default
    private Integer downloadCount = 0;

    @Schema(description = "浏览次数")
    @Builder.Default
    private Integer viewCount = 0;

    @Schema(description = "状态（0-草稿 1-已发布 2-已下架 3-已删除）")
    @Builder.Default
    private Integer status = 1;

    @Schema(description = "审核人 ID")
    private Integer auditorId;

    @Schema(description = "审核人姓名")
    private String auditorName;

    @Schema(description = "审核意见")
    private String auditOpinion;

    @Schema(description = "审核时间")
    private LocalDateTime auditedAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "封面图片 URL")
    private String coverImageUrl;

    @Schema(description = "关联资料 ID 列表（用于版本管理）")
    private List<Integer> relatedMaterialIds;

    @Schema(description = "版本号")
    @Builder.Default
    private String version = "1.0";

    @Schema(description = "是否最新版本")
    @Builder.Default
    private Boolean isLatestVersion = true;

    @Schema(description = "过期时间（可选，用于临时文件）")
    private LocalDateTime expireTime;

    @Schema(description = "水印设置（0-无水印 1-文字水印 2-图片水印）")
    @Builder.Default
    private Integer watermarkType = 0;

    @Schema(description = "水印内容")
    private String watermarkContent;
}
