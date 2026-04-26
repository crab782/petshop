package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * BI 告警规则表实体类
 * 用于存储告警规则配置
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("bi_alert_rule")
public class BiAlertRule implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 规则编码
     */
    @TableField("rule_code")
    private String ruleCode;

    /**
     * 规则名称
     */
    @TableField("rule_name")
    private String ruleName;

    /**
     * 规则类型：threshold/trend/anomaly/custom
     */
    @TableField("rule_type")
    private String ruleType;

    /**
     * 业务域：user/merchant/order/service/product/revenue
     */
    @TableField("business_domain")
    private String businessDomain;

    /**
     * 关联指标编码
     */
    @TableField("metric_code")
    private String metricCode;

    /**
     * 条件类型：gt/lt/eq/between/range
     */
    @TableField("condition_type")
    private String conditionType;

    /**
     * 阈值
     */
    @TableField("threshold_value")
    private BigDecimal thresholdValue;

    /**
     * 最小阈值
     */
    @TableField("threshold_min")
    private BigDecimal thresholdMin;

    /**
     * 最大阈值
     */
    @TableField("threshold_max")
    private BigDecimal thresholdMax;

    /**
     * 对比周期：day/week/month
     */
    @TableField("comparison_period")
    private String comparisonPeriod;

    /**
     * 对比比例（%）
     */
    @TableField("comparison_ratio")
    private BigDecimal comparisonRatio;

    /**
     * 告警级别：info/warning/critical
     */
    @TableField("alert_level")
    private String alertLevel;

    /**
     * 告警频率：once/hourly/daily/always
     */
    @TableField("alert_frequency")
    private String alertFrequency;

    /**
     * 检查间隔（秒）
     */
    @TableField("check_interval")
    private Integer checkInterval;

    /**
     * 生效时间开始
     */
    @TableField("effective_time_start")
    private java.time.LocalTime effectiveTimeStart;

    /**
     * 生效时间结束
     */
    @TableField("effective_time_end")
    private java.time.LocalTime effectiveTimeEnd;

    /**
     * 生效星期：1-7
     */
    @TableField("effective_days")
    private String effectiveDays;

    /**
     * 通知渠道：sms/email/webhook/dingtalk/wechat
     */
    @TableField("notification_channels")
    private String notificationChannels;

    /**
     * 通知接收人列表
     */
    @TableField("notification_recipients")
    private String notificationRecipients;

    /**
     * 告警消息模板
     */
    @TableField("alert_template")
    private String alertTemplate;

    /**
     * 回调 URL
     */
    @TableField("callback_url")
    private String callbackUrl;

    /**
     * 是否启用：0-否，1-是
     */
    @TableField("is_active")
    private Boolean isActive;

    /**
     * 触发次数
     */
    @TableField("trigger_count")
    private Long triggerCount;

    /**
     * 最后触发时间
     */
    @TableField("last_trigger_time")
    private LocalDateTime lastTriggerTime;

    /**
     * 规则描述
     */
    @TableField("description")
    private String description;

    /**
     * 创建人 ID
     */
    @TableField("created_by")
    private Long createdBy;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
