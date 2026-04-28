package com.petshop.entity.monitor;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 告警日志实体类
 * 用于记录告警触发和处理的日志
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("alert_log")
@Schema(description = "告警日志")
public class AlertLog implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 告警规则 ID
     */
    @TableField("rule_id")
    @Schema(description = "告警规则 ID")
    private Integer ruleId;

    /**
     * 规则名称
     */
    @TableField("rule_name")
    @Schema(description = "规则名称")
    private String ruleName;

    /**
     * 监控指标 ID
     */
    @TableField("metric_id")
    @Schema(description = "监控指标 ID")
    private Integer metricId;

    /**
     * 指标名称
     */
    @TableField("metric_name")
    @Schema(description = "指标名称")
    private String metricName;

    /**
     * 告警级别：info-信息，warning-警告，critical-严重，emergency-紧急
     */
    @TableField("alert_level")
    @Schema(description = "告警级别：info-信息，warning-警告，critical-严重，emergency-紧急")
    private String alertLevel;

    /**
     * 告警状态：firing-告警中，resolved-已恢复，acknowledged-已确认，silenced-已静默
     */
    @TableField("alert_status")
    @Schema(description = "告警状态：firing-告警中，resolved-已恢复，acknowledged-已确认，silenced-已静默")
    private String alertStatus;

    /**
     * 触发值
     */
    @TableField("trigger_value")
    @Schema(description = "触发值")
    private BigDecimal triggerValue;

    /**
     * 阈值
     */
    @TableField("threshold_value")
    @Schema(description = "阈值")
    private BigDecimal thresholdValue;

    /**
     * 触发条件描述
     */
    @TableField("condition_desc")
    @Schema(description = "触发条件描述")
    private String conditionDesc;

    /**
     * 告警标题
     */
    @TableField("alert_title")
    @Schema(description = "告警标题")
    private String alertTitle;

    /**
     * 告警内容
     */
    @TableField("alert_content")
    @Schema(description = "告警内容")
    private String alertContent;

    /**
     * 告警详情（JSON格式）
     */
    @TableField("alert_detail")
    @Schema(description = "告警详情（JSON格式）")
    private String alertDetail;

    /**
     * 触发时间
     */
    @TableField("trigger_time")
    @Schema(description = "触发时间")
    private LocalDateTime triggerTime;

    /**
     * 恢复时间
     */
    @TableField("resolved_time")
    @Schema(description = "恢复时间")
    private LocalDateTime resolvedTime;

    /**
     * 确认时间
     */
    @TableField("acknowledged_time")
    @Schema(description = "确认时间")
    private LocalDateTime acknowledgedTime;

    /**
     * 确认人 ID
     */
    @TableField("acknowledged_by")
    @Schema(description = "确认人 ID")
    private Integer acknowledgedBy;

    /**
     * 确认备注
     */
    @TableField("acknowledged_note")
    @Schema(description = "确认备注")
    private String acknowledgedNote;

    /**
     * 处理时间
     */
    @TableField("handled_time")
    @Schema(description = "处理时间")
    private LocalDateTime handledTime;

    /**
     * 处理人 ID
     */
    @TableField("handled_by")
    @Schema(description = "处理人 ID")
    private Integer handledBy;

    /**
     * 处理结果
     */
    @TableField("handle_result")
    @Schema(description = "处理结果")
    private String handleResult;

    /**
     * 处理备注
     */
    @TableField("handle_note")
    @Schema(description = "处理备注")
    private String handleNote;

    /**
     * 通知状态：pending-待发送，sent-已发送，failed-发送失败
     */
    @TableField("notify_status")
    @Schema(description = "通知状态：pending-待发送，sent-已发送，failed-发送失败")
    private String notifyStatus;

    /**
     * 通知发送时间
     */
    @TableField("notify_sent_time")
    @Schema(description = "通知发送时间")
    private LocalDateTime notifySentTime;

    /**
     * 通知发送次数
     */
    @TableField("notify_count")
    @Schema(description = "通知发送次数")
    private Integer notifyCount;

    /**
     * 最后通知时间
     */
    @TableField("last_notify_time")
    @Schema(description = "最后通知时间")
    private LocalDateTime lastNotifyTime;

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
     * 标签（JSON格式）
     */
    @TableField("tags")
    @Schema(description = "标签（JSON格式）")
    private String tags;

    /**
     * 扩展信息（JSON格式）
     */
    @TableField("extra_info")
    @Schema(description = "扩展信息（JSON格式）")
    private String extraInfo;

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
