package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * BI 告警日志表实体类
 * 用于存储告警触发记录
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("bi_alert_log")
public class BiAlertLog implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 告警规则 ID
     */
    @TableField("rule_id")
    private Long ruleId;

    /**
     * 告警编码
     */
    @TableField("alert_code")
    private String alertCode;

    /**
     * 告警级别：info/warning/critical
     */
    @TableField("alert_level")
    private String alertLevel;

    /**
     * 指标编码
     */
    @TableField("metric_code")
    private String metricCode;

    /**
     * 指标值
     */
    @TableField("metric_value")
    private BigDecimal metricValue;

    /**
     * 阈值
     */
    @TableField("threshold_value")
    private BigDecimal thresholdValue;

    /**
     * 告警内容
     */
    @TableField("alert_content")
    private String alertContent;

    /**
     * 告警时数据快照
     */
    @TableField("alert_data")
    private String alertData;

    /**
     * 通知状态：pending/sent/failed
     */
    @TableField("notification_status")
    private String notificationStatus;

    /**
     * 通知结果
     */
    @TableField("notification_result")
    private String notificationResult;

    /**
     * 是否已处理：0-否，1-是
     */
    @TableField("is_processed")
    private Boolean isProcessed;

    /**
     * 处理人 ID
     */
    @TableField("processed_by")
    private Long processedBy;

    /**
     * 处理时间
     */
    @TableField("processed_time")
    private LocalDateTime processedTime;

    /**
     * 处理备注
     */
    @TableField("process_remark")
    private String processRemark;

    /**
     * 触发时间
     */
    @TableField(value = "triggered_at", fill = FieldFill.INSERT)
    private LocalDateTime triggeredAt;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
