package com.petshop.entity.config;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 配置审核实体类
 * 用于配置变更的审核流程管理
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("config_audit")
@Schema(description = "配置审核实体")
public class ConfigAudit implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @TableField("config_id")
    @Schema(description = "配置项 ID")
    private Integer configId;

    @TableField("config_key")
    @Schema(description = "配置键（冗余字段）")
    private String configKey;

    @TableField("audit_type")
    @Schema(description = "审核类型：create/update/delete")
    private String auditType;

    @TableField("old_value")
    @Schema(description = "旧值")
    private String oldValue;

    @TableField("new_value")
    @Schema(description = "新值")
    private String newValue;

    @TableField("audit_reason")
    @Schema(description = "审核原因")
    private String auditReason;

    @TableField("audit_status")
    @Schema(description = "审核状态：pending/approved/rejected/cancelled")
    private String auditStatus;

    @TableField("applicant_id")
    @Schema(description = "申请人 ID")
    private Integer applicantId;

    @TableField("applicant_name")
    @Schema(description = "申请人姓名（冗余字段）")
    private String applicantName;

    @TableField(value = "applied_at", fill = FieldFill.INSERT)
    @Schema(description = "申请时间")
    private LocalDateTime appliedAt;

    @TableField("auditor_id")
    @Schema(description = "审核人 ID")
    private Integer auditorId;

    @TableField("auditor_name")
    @Schema(description = "审核人姓名（冗余字段）")
    private String auditorName;

    @TableField("audited_at")
    @Schema(description = "审核时间")
    private LocalDateTime auditedAt;

    @TableField("audit_comment")
    @Schema(description = "审核意见")
    private String auditComment;

    @TableField("reject_reason")
    @Schema(description = "拒绝原因")
    private String rejectReason;

    @TableField("priority")
    @Schema(description = "优先级：low/medium/high/urgent")
    private String priority;

    @TableField("ip_address")
    @Schema(description = "操作 IP")
    private String ipAddress;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
