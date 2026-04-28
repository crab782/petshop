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
 * 内容举报请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "内容举报请求")
public class ContentReportRequest {

    @Schema(description = "举报 ID")
    private Long id;

    @Schema(description = "举报类型：review-评价，question-问答，comment-评论，user-用户，merchant-商家")
    @Pattern(regexp = "^(review|question|comment|user|merchant)$", message = "举报类型无效")
    private String reportType;

    @Schema(description = "举报原因：illegal-违法，porn-色情，violence-暴力，fraud-欺诈，harassment-骚扰，spam-垃圾信息，other-其他")
    @Pattern(regexp = "^(illegal|porn|violence|fraud|harassment|spam|other)$", message = "举报原因无效")
    private String reportReason;

    @Schema(description = "处理状态：pending-待处理，investigating-调查中，validated-已核实，invalid-无效举报，processed-已处理")
    @Pattern(regexp = "^(pending|investigating|validated|invalid|processed)$", message = "处理状态无效")
    private String processStatus;

    @Schema(description = "处理结果：none-无处理，delete-删除内容，warn-警告，ban-封禁，compensate-赔偿")
    @Pattern(regexp = "^(none|delete|warn|ban|compensate)$", message = "处理结果无效")
    private String processResult;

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
     * 创建内容举报请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建内容举报请求")
    public static class CreateRequest {
        @NotBlank(message = "举报类型不能为空")
        private String reportType;

        @NotNull(message = "被举报对象 ID 不能为空")
        private Long targetId;

        @NotNull(message = "举报人 ID 不能为空")
        private Long reporterId;

        @NotNull(message = "被举报人 ID 不能为空")
        private Long reportedUserId;

        @NotBlank(message = "举报原因不能为空")
        private String reportReason;

        @Size(max = 1000, message = "举报描述不能超过 1000 字符")
        private String reportDescription;

        private String evidenceImages;
    }

    /**
     * 更新内容举报请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新内容举报请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(pending|investigating|validated|invalid|processed)$", message = "处理状态无效")
        private String processStatus;

        @Pattern(regexp = "^(none|delete|warn|ban|compensate)$", message = "处理结果无效")
        private String processResult;

        @Size(max = 1000, message = "处理说明不能超过 1000 字符")
        private String processNote;

        private Long processorId;
    }

    /**
     * 批量处理请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量处理请求")
    public static class BatchProcessRequest {
        @NotEmpty(message = "ID 列表不能为空")
        private List<Long> ids;

        @NotBlank(message = "处理状态不能为空")
        private String processStatus;

        @NotBlank(message = "处理结果不能为空")
        private String processResult;

        @NotNull(message = "处理人 ID 不能为空")
        private Long processorId;

        private String processNote;
    }
}
