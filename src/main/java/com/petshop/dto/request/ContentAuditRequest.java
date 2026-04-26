package com.petshop.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 内容审核请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "内容审核请求")
public class ContentAuditRequest {
    @Schema(description = "内容 ID")
    @NotNull(message = "内容 ID 不能为空")
    private Long contentId;

    @Schema(description = "内容类型：article-文章，comment-评论，image-图片，video-视频")
    @NotBlank(message = "内容类型不能为空")
    private String contentType;

    @Schema(description = "审核结果：approved-通过，rejected-拒绝")
    @NotBlank(message = "审核结果不能为空")
    private String auditResult;

    @Schema(description = "拒绝原因")
    private String rejectReason;

    @Schema(description = "审核人 ID")
    @NotNull(message = "审核人 ID 不能为空")
    private Long auditorId;
}
