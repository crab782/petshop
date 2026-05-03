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

/**
 * 资料实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_material")
@Schema(description = "资料")
public class OaMaterial {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 商家 ID
     */
    @Schema(description = "商家 ID")
    private Integer merchantId;

    /**
     * 资料标题
     */
    @Schema(description = "资料标题")
    private String title;

    /**
     * 资料描述
     */
    @Schema(description = "资料描述")
    private String description;

    /**
     * 资料分类（0-培训资料，1-制度文档，2-操作手册，3-模板文件）
     */
    @Schema(description = "资料分类")
    private Integer category;

    /**
     * 资料标签（逗号分隔）
     */
    @Schema(description = "资料标签")
    private String tags;

    /**
     * 文件 URL
     */
    @Schema(description = "文件 URL")
    private String fileUrl;

    /**
     * 文件类型（pdf, doc, docx, xls, xlsx, ppt, pptx 等）
     */
    @Schema(description = "文件类型")
    private String fileType;

    /**
     * 文件大小（字节）
     */
    @Schema(description = "文件大小")
    private Long fileSize;

    /**
     * 上传人 ID（商家用户 ID）
     */
    @Schema(description = "上传人 ID")
    private Integer uploaderId;

    /**
     * 上传人姓名
     */
    @Schema(description = "上传人姓名")
    private String uploaderName;

    /**
     * 上传部门
     */
    @Schema(description = "上传部门")
    private String department;

    /**
     * 下载次数
     */
    @Schema(description = "下载次数")
    private Integer downloadCount;

    /**
     * 浏览次数
     */
    @Schema(description = "浏览次数")
    private Integer viewCount;

    /**
     * 是否公开（0-不公开，1-公开）
     */
    @Schema(description = "是否公开")
    private Boolean isPublic;

    /**
     * 状态（0-草稿，1-已发布，2-已归档）
     */
    @Schema(description = "状态")
    private Integer status;

    /**
     * 权限类型（PUBLIC/PRIVATE/ASSIGNED）
     */
    @Schema(description = "权限类型")
    private String permissionType;

    /**
     * 可见用户 ID 列表（逗号分隔）
     */
    @Schema(description = "可见用户 ID 列表")
    private String visibleUserIds;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
