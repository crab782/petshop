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

    @Schema(description = "预览 ID")
    private Long previewId;

    @Schema(description = "文档 ID")
    private Long documentId;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户类型")
    private String userType;

    @Schema(description = "用户名")
    private String userName;

    @Schema(description = "IP 地址")
    private String ipAddress;

    @Schema(description = "设备信息")
    private String deviceInfo;

    @Schema(description = "浏览器信息")
    private String browserInfo;

    @Schema(description = "预览时长(秒)")
    private Integer duration;

    @Schema(description = "预览页数")
    private Integer viewedPages;

    @Schema(description = "是否下载")
    private Boolean downloaded;

    @Schema(description = "是否打印")
    private Boolean printed;

    @Schema(description = "预览时间")
    private LocalDateTime previewTime;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
