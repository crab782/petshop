package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 资料 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "资料 DTO")
public class MaterialDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "资料标题")
    private String title;

    @Schema(description = "资料描述")
    private String description;

    @Schema(description = "资料分类")
    private Integer category;

    @Schema(description = "资料标签")
    private String tags;

    @Schema(description = "文件 URL")
    private String fileUrl;

    @Schema(description = "文件类型")
    private String fileType;

    @Schema(description = "文件大小")
    private Long fileSize;

    @Schema(description = "上传人 ID")
    private Integer uploaderId;

    @Schema(description = "上传人姓名")
    private String uploaderName;

    @Schema(description = "上传部门")
    private String department;

    @Schema(description = "下载次数")
    private Integer downloadCount;

    @Schema(description = "浏览次数")
    private Integer viewCount;

    @Schema(description = "是否公开")
    private Boolean isPublic;

    @Schema(description = "状态")
    private Integer status;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "文件大小（格式化后）")
    private String formattedFileSize;
}
