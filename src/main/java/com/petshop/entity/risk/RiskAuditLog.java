package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 内容审核日志实体
 * 用于记录内容审核的操作日志
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_audit_log")
@Schema(description = "内容审核日志")
public class RiskAuditLog implements Serializable {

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
    @Schema(description = "内容类型")
    private String contentType;

    /**
     * 内容 ID
     */
    @TableField("content_id")
    @Schema(description = "内容 ID")
    private Integer contentId;

    /**
     * 操作类型
     */
    @TableField("action")
    @Schema(description = "操作类型：submit/approve/reject/ignore/escalate/revert")
    private String action;

    /**
     * 操作人 ID
     */
    @TableField("operator_id")
    @Schema(description = "操作人 ID")
    private Integer operatorId;

    /**
     * 操作人类型
     */
    @TableField("operator_type")
    @Schema(description = "操作人类型：user/merchant/admin/system")
    private String operatorType;

    /**
     * 操作原因
     */
    @TableField("reason")
    @Schema(description = "操作原因")
    private String reason;

    /**
     * 操作详情（JSON）
     */
    @TableField("details")
    @Schema(description = "操作详情（JSON）")
    private String details;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
