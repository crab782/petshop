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
 * 风险预警实体
 * 用于记录风险预警信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_warning")
@Schema(description = "风险预警")
public class RiskWarning implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 预警类型
     */
    @TableField("warning_type")
    @Schema(description = "预警类型：transaction/content/qualification/data/security/system")
    private String warningType;

    /**
     * 预警等级
     */
    @TableField("warning_level")
    @Schema(description = "预警等级：low/medium/high/critical")
    private String warningLevel;

    /**
     * 预警标题
     */
    @TableField("title")
    @Schema(description = "预警标题")
    private String title;

    /**
     * 预警内容
     */
    @TableField("content")
    @Schema(description = "预警内容")
    private String content;

    /**
     * 触发规则
     */
    @TableField("trigger_rule")
    @Schema(description = "触发规则")
    private String triggerRule;

    /**
     * 触发值
     */
    @TableField("trigger_value")
    @Schema(description = "触发值")
    private BigDecimal triggerValue;

    /**
     * 相关数据（JSON）
     */
    @TableField("related_data")
    @Schema(description = "相关数据（JSON）")
    private String relatedData;

    /**
     * 关联实体类型
     */
    @TableField("entity_type")
    @Schema(description = "关联实体类型")
    private String entityType;

    /**
     * 关联实体 ID
     */
    @TableField("entity_id")
    @Schema(description = "关联实体 ID")
    private Integer entityId;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/processing/resolved/ignored")
    private String status;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Integer handlerId;

    /**
     * 处理结果
     */
    @TableField("handle_result")
    @Schema(description = "处理结果")
    private String handleResult;

    /**
     * 通知方式
     */
    @TableField("notify_method")
    @Schema(description = "通知方式：email/sms/push/system")
    private String notifyMethod;

    /**
     * 通知状态
     */
    @TableField("notify_status")
    @Schema(description = "通知状态：pending/sent/failed")
    private String notifyStatus;

    /**
     * 通知时间
     */
    @TableField("notified_at")
    @Schema(description = "通知时间")
    private LocalDateTime notifiedAt;

    /**
     * 处理时间
     */
    @TableField("handled_at")
    @Schema(description = "处理时间")
    private LocalDateTime handledAt;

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
