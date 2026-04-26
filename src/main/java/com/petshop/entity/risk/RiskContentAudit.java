package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 内容审核记录实体
 * 用于记录各类内容的审核信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_content_audit")
@Schema(description = "内容审核记录")
public class RiskContentAudit implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 内容类型
     */
    @TableField("content_type")
    @Schema(description = "内容类型：review/comment/product_desc/service_desc/avatar/nickname/announcement")
    private String contentType;

    /**
     * 内容 ID
     */
    @TableField("content_id")
    @Schema(description = "内容 ID")
    private Integer contentId;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Integer merchantId;

    /**
     * 文本内容
     */
    @TableField("content_text")
    @Schema(description = "文本内容")
    private String contentText;

    /**
     * 图片列表（JSON）
     */
    @TableField("content_images")
    @Schema(description = "图片列表（JSON）")
    private String contentImages;

    /**
     * 审核状态
     */
    @TableField("audit_status")
    @Schema(description = "审核状态：pending/approved/rejected/reviewing")
    private String auditStatus;

    /**
     * 拒绝原因
     */
    @TableField("reject_reason")
    @Schema(description = "拒绝原因")
    private String rejectReason;

    /**
     * 敏感词列表（JSON）
     */
    @TableField("sensitive_words")
    @Schema(description = "敏感词列表（JSON）")
    private String sensitiveWords;

    /**
     * 审核人 ID
     */
    @TableField("auditor_id")
    @Schema(description = "审核人 ID")
    private Integer auditorId;

    /**
     * 审核时间
     */
    @TableField("audited_at")
    @Schema(description = "审核时间")
    private LocalDateTime auditedAt;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
