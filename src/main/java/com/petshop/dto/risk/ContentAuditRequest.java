package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 内容审核请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "内容审核请求")
public class ContentAuditRequest {

    @Schema(description = "审核记录 ID")
    private Long id;

    @Schema(description = "内容类型：review-评价，question-问答，comment-评论，avatar-头像，nickname-昵称")
    @Pattern(regexp = "^(review|question|comment|avatar|nickname)$", message = "内容类型无效")
    private String contentType;

    @Schema(description = "内容 ID")
    private Long contentId;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "审核状态：pending-待审核，passed-已通过，rejected-已拒绝，reviewing-审核中")
    @Pattern(regexp = "^(pending|passed|rejected|reviewing)$", message = "审核状态无效")
    private String auditStatus;

    @Schema(description = "违规类型：none-无违规，sensitive-敏感词，porn-色情，violence-暴力，politics-政治，ad-广告，fraud-欺诈")
    @Pattern(regexp = "^(none|sensitive|porn|violence|politics|ad|fraud)$", message = "违规类型无效")
    private String violationType;

    @Schema(description = "开始时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建内容审核请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建内容审核请求")
    public static class CreateRequest {
        @NotBlank(message = "内容类型不能为空")
        private String contentType;

        @NotNull(message = "内容 ID 不能为空")
        private Long contentId;

        @NotNull(message = "用户 ID 不能为空")
        private Long userId;

        @Size(max = 10000, message = "内容文本不能超过 10000 字符")
        private String contentText;

        private String contentUrl;
        private String autoAuditResult;
        private Double autoAuditConfidence;
    }

    /**
     * 更新内容审核请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新内容审核请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @NotBlank(message = "审核状态不能为空")
        @Pattern(regexp = "^(pending|passed|rejected|reviewing)$", message = "审核状态无效")
        private String auditStatus;

        private String violationType;
        private String auditNote;
        private Long auditorId;
    }

    /**
     * 批量审核请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量审核请求")
    public static class BatchAuditRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "审核状态不能为空")
        @Pattern(regexp = "^(passed|rejected)$", message = "审核状态无效")
        private String auditStatus;

        @NotNull(message = "审核人 ID 不能为空")
        private Long auditorId;

        private String violationType;
        private String auditNote;
    }
}
