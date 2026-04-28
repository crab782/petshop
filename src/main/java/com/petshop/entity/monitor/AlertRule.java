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
 * 告警规则实体类
 * 用于定义告警触发规则
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("alert_rule")
@Schema(description = "告警规则")
public class AlertRule implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 规则名称
     */
    @TableField("rule_name")
    @Schema(description = "规则名称")
    private String ruleName;

    /**
     * 规则编码（唯一标识）
     */
    @TableField("rule_code")
    @Schema(description = "规则编码（唯一标识）")
    private String ruleCode;

    /**
     * 关联监控指标 ID
     */
    @TableField("metric_id")
    @Schema(description = "关联监控指标 ID")
    private Integer metricId;

    /**
     * 规则类型：threshold-阈值告警，trend-趋势告警，anomaly-异常告警，composite-复合告警
     */
    @TableField("rule_type")
    @Schema(description = "规则类型：threshold-阈值告警，trend-趋势告警，anomaly-异常告警，composite-复合告警")
    private String ruleType;

    /**
     * 告警级别：info-信息，warning-警告，critical-严重，emergency-紧急
     */
    @TableField("alert_level")
    @Schema(description = "告警级别：info-信息，warning-警告，critical-严重，emergency-紧急")
    private String alertLevel;

    /**
     * 触发条件类型：gt-大于，lt-小于，gte-大于等于，lte-小于等于，eq-等于，neq-不等于，between-区间，outside-区间外
     */
    @TableField("condition_type")
    @Schema(description = "触发条件类型：gt-大于，lt-小于，gte-大于等于，lte-小于等于，eq-等于，neq-不等于，between-区间，outside-区间外")
    private String conditionType;

    /**
     * 阈值
     */
    @TableField("threshold_value")
    @Schema(description = "阈值")
    private BigDecimal thresholdValue;

    /**
     * 阈值上限（用于区间判断）
     */
    @TableField("threshold_upper")
    @Schema(description = "阈值上限（用于区间判断）")
    private BigDecimal thresholdUpper;

    /**
     * 持续时间（秒）
     */
    @TableField("duration")
    @Schema(description = "持续时间（秒）")
    private Integer duration;

    /**
     * 触发次数阈值
     */
    @TableField("trigger_count")
    @Schema(description = "触发次数阈值")
    private Integer triggerCount;

    /**
     * 统计周期（秒）
     */
    @TableField("stat_period")
    @Schema(description = "统计周期（秒）")
    private Integer statPeriod;

    /**
     * 统计方式：avg-平均值，max-最大值，min-最小值，sum-总和，count-计数
     */
    @TableField("stat_method")
    @Schema(description = "统计方式：avg-平均值，max-最大值，min-最小值，sum-总和，count-计数")
    private String statMethod;

    /**
     * 通知方式（JSON数组）：email-邮件，sms-短信，push-推送，webhook-Webhook
     */
    @TableField("notify_channels")
    @Schema(description = "通知方式（JSON数组）：email-邮件，sms-短信，push-推送，webhook-Webhook")
    private String notifyChannels;

    /**
     * 通知接收人（JSON数组，用户ID列表）
     */
    @TableField("notify_receivers")
    @Schema(description = "通知接收人（JSON数组，用户ID列表）")
    private String notifyReceivers;

    /**
     * 通知模板 ID
     */
    @TableField("notify_template_id")
    @Schema(description = "通知模板 ID")
    private Integer notifyTemplateId;

    /**
     * 静默时间（秒，同一告警静默期间不重复发送）
     */
    @TableField("silence_period")
    @Schema(description = "静默时间（秒，同一告警静默期间不重复发送）")
    private Integer silencePeriod;

    /**
     * 恢复通知：0-不发送，1-发送
     */
    @TableField("recovery_notify")
    @Schema(description = "恢复通知：0-不发送，1-发送")
    private Integer recoveryNotify;

    /**
     * 告警描述
     */
    @TableField("description")
    @Schema(description = "告警描述")
    private String description;

    /**
     * 处理建议
     */
    @TableField("suggestion")
    @Schema(description = "处理建议")
    private String suggestion;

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
     * 是否启用：0-禁用，1-启用
     */
    @TableField("enabled")
    @Schema(description = "是否启用：0-禁用，1-启用")
    private Integer enabled;

    /**
     * 标签（JSON格式）
     */
    @TableField("tags")
    @Schema(description = "标签（JSON格式）")
    private String tags;

    /**
     * 扩展配置（JSON格式）
     */
    @TableField("extra_config")
    @Schema(description = "扩展配置（JSON格式）")
    private String extraConfig;

    /**
     * 备注
     */
    @TableField("remark")
    @Schema(description = "备注")
    private String remark;

    /**
     * 创建人 ID
     */
    @TableField(value = "created_by", fill = FieldFill.INSERT)
    @Schema(description = "创建人 ID")
    private Integer createdBy;

    /**
     * 更新人 ID
     */
    @TableField(value = "updated_by", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新人 ID")
    private Integer updatedBy;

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

    /**
     * 逻辑删除标志：0-未删除，1-已删除
     */
    @TableLogic
    @TableField("deleted")
    @Schema(description = "逻辑删除标志：0-未删除，1-已删除")
    private Integer deleted;
}
