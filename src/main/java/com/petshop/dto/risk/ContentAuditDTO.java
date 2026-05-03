package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 内容审核 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "内容审核信息")
public class ContentAuditDTO {

    @Schema(description = "审核记录 ID")
    private Long id;

    @Schema(description = "内容类型：review-评价，question-问答，comment-评论，avatar-头像，nickname-昵称")
    private String contentType;

    @Schema(description = "内容 ID")
    private Long contentId;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "内容文本")
    private String contentText;

    @Schema(description = "内容 URL（图片/视频）")
    private String contentUrl;

    @Schema(description = "审核状态：pending-待审核，passed-已通过，rejected-已拒绝，reviewing-审核中")
    private String auditStatus;

    @Schema(description = "违规类型：none-无违规，sensitive-敏感词，porn-色情，violence-暴力，politics-政治，ad-广告，fraud-欺诈")
    private String violationType;

    @Schema(description = "机器审核结果：pass-通过，reject-拒绝，review-需人工审核")
    private String autoAuditResult;

    @Schema(description = "机器审核置信度（0-100）")
    private Double autoAuditConfidence;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    @Schema(description = "审核说明")
    private String auditNote;

    @Schema(description = "拒绝原因")
    private String rejectReason;

    @Schema(description = "敏感词列表(JSON)")
    private String sensitiveWords;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 审核详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AuditDetail {
        @Schema(description = "审核规则 ID")
        private Long ruleId;

        @Schema(description = "审核规则名称")
        private String ruleName;

        @Schema(description = "命中关键词")
        private String hitKeywords;

        @Schema(description = "审核详情描述")
        private String description;

        @Schema(description = "建议处理方式")
        private String suggestedAction;
    }
}
