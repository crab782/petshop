package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * 图片 AI 审核请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "图片 AI 审核请求")
public class ImageAuditRequest {

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "图片 URL")
    private String imageUrl;

    @Schema(description = "图片类型")
    private String imageType;

    @Schema(description = "关联实体 ID")
    private Integer entityId;

    @Schema(description = "上传用户 ID")
    private Integer uploadUserId;

    @Schema(description = "审核来源")
    private String auditSource;

    @Schema(description = "AI 服务商")
    private String aiService;

    @Schema(description = "审核结果")
    private String auditResult;

    @Schema(description = "违规类型列表")
    private List<String> violationTypes;

    @Schema(description = "AI 置信度")
    private BigDecimal aiConfidenceScore;

    @Schema(description = "AI 识别标签")
    private List<String> aiLabels;

    @Schema(description = "人工复审意见")
    private String manualReviewOpinion;

    @Schema(description = "状态")
    private String status;

    @Schema(description = "关键字搜索")
    private String keyword;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建图片审核记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建图片审核记录请求")
    public static class CreateRequest {
        @NotBlank(message = "图片 URL 不能为空")
        @Size(max = 500, message = "图片 URL 不能超过 500 字符")
        private String imageUrl;

        @NotBlank(message = "图片类型不能为空")
        @Pattern(regexp = "^(product|service|pet|review|avatar|merchant_logo)$", message = "图片类型无效")
        private String imageType;

        private Integer entityId;

        private Integer uploadUserId;
    }

    /**
     * 更新图片审核记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新图片审核记录请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pass|fail|reviewing)$", message = "审核结果无效")
        private String auditResult;

        private List<String> violationTypes;

        private BigDecimal aiConfidenceScore;

        private List<String> aiLabels;

        @Pattern(regexp = "^(pending|passed|rejected|appealed)$", message = "状态无效")
        private String status;
    }

    /**
     * 人工复审请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "人工复审请求")
    public static class ManualReviewRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @NotBlank(message = "复审意见不能为空")
        @Size(max = 500, message = "复审意见不能超过 500 字符")
        private String reviewOpinion;

        @NotBlank(message = "复审结果不能为空")
        @Pattern(regexp = "^(pass|fail)$", message = "复审结果无效")
        private String reviewResult;
    }

    /**
     * 批量操作请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量操作请求")
    public static class BatchOperationRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "操作类型不能为空")
        @Pattern(regexp = "^(pass|fail|delete|blacklist)$", message = "操作类型无效")
        private String operation;

        private String reason;
    }

    /**
     * 添加到黑名单请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "添加到黑名单请求")
    public static class AddToBlacklistRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @NotBlank(message = "拉黑原因不能为空")
        @Size(max = 500, message = "拉黑原因不能超过 500 字符")
        private String reason;
    }
}
