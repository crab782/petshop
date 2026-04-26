package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 图片 AI 审核 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "图片 AI 审核信息")
public class ImageAuditDTO {

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "图片 URL")
    private String imageUrl;

    @Schema(description = "图片类型：product/service/pet/review/avatar/merchant_logo")
    private String imageType;

    @Schema(description = "关联实体 ID")
    private Integer entityId;

    @Schema(description = "上传用户 ID")
    private Integer uploadUserId;

    @Schema(description = "审核来源：ai/manual/ai_then_manual")
    private String auditSource;

    @Schema(description = "AI 服务商")
    private String aiService;

    @Schema(description = "审核结果：pass/fail/reviewing")
    private String auditResult;

    @Schema(description = "违规类型列表")
    private List<String> violationTypes;

    @Schema(description = "AI 置信度")
    private BigDecimal aiConfidenceScore;

    @Schema(description = "AI 识别标签")
    private List<String> aiLabels;

    @Schema(description = "人工复审人 ID")
    private Integer manualReviewerId;

    @Schema(description = "人工复审意见")
    private String manualReviewOpinion;

    @Schema(description = "人工复审时间")
    private LocalDateTime manualReviewAt;

    @Schema(description = "是否列入黑名单")
    private Boolean blacklisted;

    @Schema(description = "黑名单原因")
    private String blacklistReason;

    @Schema(description = "状态：pending/passed/rejected/appealed")
    private String status;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
