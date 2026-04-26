package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 资质审核记录实体
 * 用于记录资质的审核过程
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_qualification_audit")
@Schema(description = "资质审核记录")
public class RiskQualificationAudit implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 资质 ID
     */
    @TableField("qualification_id")
    @Schema(description = "资质 ID")
    private Integer qualificationId;

    /**
     * 审核类型
     */
    @TableField("audit_type")
    @Schema(description = "审核类型：initial/renewal/change/revocation")
    private String auditType;

    /**
     * 审核状态
     */
    @TableField("audit_status")
    @Schema(description = "审核状态：pending/approved/rejected")
    private String auditStatus;

    /**
     * 审核意见
     */
    @TableField("audit_opinion")
    @Schema(description = "审核意见")
    private String auditOpinion;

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
     * 拒绝原因
     */
    @TableField("rejection_reason")
    @Schema(description = "拒绝原因")
    private String rejectionReason;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
