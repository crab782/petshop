package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 数据导出审计实体
 * 用于记录数据导出的审计信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_data_export_audit")
@Schema(description = "数据导出审计")
public class RiskDataExportAudit implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * 导出类型
     */
    @TableField("export_type")
    @Schema(description = "导出类型：user_data/order_data/financial_data/analytics/backup")
    private String exportType;

    /**
     * 数据范围（JSON）
     */
    @TableField("data_scope")
    @Schema(description = "数据范围（JSON）")
    private String dataScope;

    /**
     * 记录条数
     */
    @TableField("record_count")
    @Schema(description = "记录条数")
    private Integer recordCount;

    /**
     * 文件大小（字节）
     */
    @TableField("file_size")
    @Schema(description = "文件大小（字节）")
    private Long fileSize;

    /**
     * 导出原因
     */
    @TableField("export_reason")
    @Schema(description = "导出原因")
    private String exportReason;

    /**
     * 审批状态
     */
    @TableField("approval_status")
    @Schema(description = "审批状态：pending/approved/rejected")
    private String approvalStatus;

    /**
     * 审批人 ID
     */
    @TableField("approver_id")
    @Schema(description = "审批人 ID")
    private Integer approverId;

    /**
     * 是否已下载
     */
    @TableField("downloaded")
    @Schema(description = "是否已下载")
    private Boolean downloaded;

    /**
     * 下载时间
     */
    @TableField("downloaded_at")
    @Schema(description = "下载时间")
    private LocalDateTime downloadedAt;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
