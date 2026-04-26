package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 数据合规检查实体
 * 用于记录数据合规检查信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_data_compliance_check")
@Schema(description = "数据合规检查")
public class RiskDataComplianceCheck implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 检查类型
     */
    @TableField("check_type")
    @Schema(description = "检查类型：privacy/security/retention/access/transfer")
    private String checkType;

    /**
     * 实体类型
     */
    @TableField("entity_type")
    @Schema(description = "实体类型")
    private String entityType;

    /**
     * 实体 ID
     */
    @TableField("entity_id")
    @Schema(description = "实体 ID")
    private Integer entityId;

    /**
     * 检查项列表（JSON）
     */
    @TableField("check_items")
    @Schema(description = "检查项列表（JSON）")
    private String checkItems;

    /**
     * 检查结果
     */
    @TableField("check_result")
    @Schema(description = "检查结果：pass/fail/warning")
    private String checkResult;

    /**
     * 违规项（JSON）
     */
    @TableField("violations")
    @Schema(description = "违规项（JSON）")
    private String violations;

    /**
     * 风险等级
     */
    @TableField("risk_level")
    @Schema(description = "风险等级：low/medium/high/critical")
    private String riskLevel;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/rectifying/rectified/ignored")
    private String status;

    /**
     * 整改截止日期
     */
    @TableField("rectification_deadline")
    @Schema(description = "整改截止日期")
    private LocalDate rectificationDeadline;

    /**
     * 是否已整改
     */
    @TableField("rectified")
    @Schema(description = "是否已整改")
    private Boolean rectified;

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
