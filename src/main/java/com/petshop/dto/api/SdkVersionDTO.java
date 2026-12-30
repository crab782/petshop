package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * SDK 版本 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "SDK 版本 DTO")
public class SdkVersionDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "SDK 名称")
    private String sdkName;

    @Schema(description = "版本号")
    private String version;

    @Schema(description = "编程语言：java, python, javascript, go, php")
    private String language;

    @Schema(description = "下载地址")
    private String downloadUrl;

    @Schema(description = "文档地址")
    private String docUrl;

    @Schema(description = "更新日志")
    private String changelog;

    @Schema(description = "是否为最新版本")
    private Boolean isLatest;

    @Schema(description = "是否启用")
    private Boolean enabled;

    @Schema(description = "下载次数")
    private Integer downloadCount;

    @Schema(description = "发布时间")
    private LocalDateTime releasedAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
