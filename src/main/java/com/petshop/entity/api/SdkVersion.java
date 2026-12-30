package com.petshop.entity.api;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * SDK版本实体类
 * 用于管理SDK版本信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("sdk_version")
@Schema(description = "SDK版本")
public class SdkVersion implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键ID")
    private Integer id;

    /**
     * SDK名称
     */
    @TableField("sdk_name")
    @Schema(description = "SDK名称")
    private String sdkName;

    /**
     * 版本号
     */
    @TableField("version")
    @Schema(description = "版本号")
    private String version;

    /**
     * 编程语言：java, python, javascript, go, php
     */
    @TableField("language")
    @Schema(description = "编程语言：java, python, javascript, go, php")
    private String language;

    /**
     * 下载地址
     */
    @TableField("download_url")
    @Schema(description = "下载地址")
    private String downloadUrl;

    /**
     * 文档地址
     */
    @TableField("doc_url")
    @Schema(description = "文档地址")
    private String docUrl;

    /**
     * 更新日志
     */
    @TableField("changelog")
    @Schema(description = "更新日志")
    private String changelog;

    /**
     * 是否为最新版本
     */
    @TableField("is_latest")
    @Schema(description = "是否为最新版本")
    private Boolean isLatest;

    /**
     * 是否启用
     */
    @TableField("enabled")
    @Schema(description = "是否启用")
    private Boolean enabled;

    /**
     * 下载次数
     */
    @TableField("download_count")
    @Schema(description = "下载次数")
    private Integer downloadCount;

    /**
     * 发布时间
     */
    @TableField("released_at")
    @Schema(description = "发布时间")
    private LocalDateTime releasedAt;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
