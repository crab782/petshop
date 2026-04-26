package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 内容风控实体
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@TableName("risk_content")
@Schema(description = "内容风控")
public class RiskContent {
    @TableId(type = IdType.AUTO)
    @Schema(description = "ID")
    private Long id;

    @Schema(description = "内容 ID")
    private Long contentId;

    @Schema(description = "内容类型：article-文章，comment-评论，image-图片，video-视频")
    private String contentType;

    @Schema(description = "内容文本")
    private String contentText;

    @Schema(description = "内容 URL")
    private String contentUrl;

    @Schema(description = "审核状态：pending-待审核，approved-已通过，rejected-已拒绝")
    private String auditStatus;

    @Schema(description = "机器审核结果：pass-通过，review-需人工审核，block-直接拦截")
    private String machineAuditResult;

    @Schema(description = "人工审核结果")
    private String manualAuditResult;

    @Schema(description = "拒绝原因")
    private String rejectReason;

    @Schema(description = "命中敏感词")
    private String hitSensitiveWords;

    @Schema(description = "风险等级：low-低级，medium-中级，high-高级")
    private String riskLevel;

    @Schema(description = "风险分数")
    private Integer riskScore;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核时间")
    private LocalDateTime auditTime;

    @Schema(description = "创建时间")
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
