package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 图片 AI 审核记录实体
 * 用于存储和管理图片 AI 审核记录
 * 对应数据库表：risk_image_audit
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_image_audit")
@Schema(description = "图片 AI 审核记录")
public class RiskImageAudit implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 图片 URL
     */
    @TableField("image_url")
    @Schema(description = "图片 URL")
    private String imageUrl;

    /**
     * 图片类型
     */
    @TableField("image_type")
    @Schema(description = "图片类型：product/service/pet/review/avatar/merchant_logo")
    private String imageType;

    /**
     * 关联实体 ID（商品 ID/服务 ID 等）
     */
    @TableField("entity_id")
    @Schema(description = "关联实体 ID")
    private Integer entityId;

    /**
     * 上传用户 ID
     */
    @TableField("upload_user_id")
    @Schema(description = "上传用户 ID")
    private Integer uploadUserId;

    /**
     * 审核来源
     */
    @TableField("audit_source")
    @Schema(description = "审核来源：ai/manual/ai_then_manual")
    private String auditSource;

    /**
     * AI 服务商（aliyun/baidu/tencent）
     */
    @TableField("ai_service")
    @Schema(description = "AI 服务商")
    private String aiService;

    /**
     * 审核结果
     */
    @TableField("audit_result")
    @Schema(description = "审核结果：pass/fail/reviewing")
    private String auditResult;

    /**
     * 违规类型列表（JSON）
     */
    @TableField("violation_types")
    @Schema(description = "违规类型列表（JSON）")
    private String violationTypes;

    /**
     * AI 置信度（0-100）
     */
    @TableField("ai_confidence_score")
    @Schema(description = "AI 置信度")
    private BigDecimal aiConfidenceScore;

    /**
     * AI 识别标签（JSON）
     */
    @TableField("ai_labels")
    @Schema(description = "AI 识别标签（JSON）")
    private String aiLabels;

    /**
     * 人工复审人 ID
     */
    @TableField("manual_reviewer_id")
    @Schema(description = "人工复审人 ID")
    private Integer manualReviewerId;

    /**
     * 人工复审意见
     */
    @TableField("manual_review_opinion")
    @Schema(description = "人工复审意见")
    private String manualReviewOpinion;

    /**
     * 人工复审时间
     */
    @TableField("manual_review_at")
    @Schema(description = "人工复审时间")
    private LocalDateTime manualReviewAt;

    /**
     * 是否列入黑名单
     */
    @TableField("blacklisted")
    @Schema(description = "是否列入黑名单")
    private Boolean blacklisted;

    /**
     * 黑名单原因
     */
    @TableField("blacklist_reason")
    @Schema(description = "黑名单原因")
    private String blacklistReason;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/passed/rejected/appealed")
    private String status;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
