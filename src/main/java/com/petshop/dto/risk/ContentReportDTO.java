package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 内容举报 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "内容举报信息")
public class ContentReportDTO {

    @Schema(description = "举报 ID")
    private Long id;

    @Schema(description = "内容类型：review-评价，comment-评论，product-商品，service-服务")
    private String contentType;

    @Schema(description = "内容 ID")
    private Long contentId;

    @Schema(description = "举报类型：review-评价，question-问答，comment-评论，user-用户，merchant-商家")
    private String reportType;

    @Schema(description = "被举报对象 ID")
    private Long targetId;

    @Schema(description = "举报人 ID")
    private Long reporterId;

    @Schema(description = "被举报人 ID")
    private Long reportedUserId;

    @Schema(description = "举报原因：illegal-违法，porn-色情，violence-暴力，fraud-欺诈，harassment-骚扰，spam-垃圾信息，other-其他")
    private String reportReason;

    @Schema(description = "举报描述")
    private String reportDescription;

    @Schema(description = "证据图片 URL 列表，逗号分隔")
    private String evidenceImages;

    @Schema(description = "处理状态：pending-待处理，investigating-调查中，validated-已核实，invalid-无效举报，processed-已处理")
    private String processStatus;

    @Schema(description = "处理结果：none-无处理，delete-删除内容，warn-警告，ban-封禁，compensate-赔偿")
    private String processResult;

    @Schema(description = "处理人 ID")
    private Long processorId;

    @Schema(description = "处理时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime processTime;

    @Schema(description = "处理说明")
    private String processNote;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 举报详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReportDetail {
        @Schema(description = "举报内容摘要")
        private String contentSummary;

        @Schema(description = "举报时间")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime reportTime;

        @Schema(description = "举报人信息")
        private String reporterInfo;

        @Schema(description = "被举报对象信息")
        private String targetInfo;

        @Schema(description = "证据列表")
        private String evidenceList;
    }
}
