package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("monitoring_alert")
@Schema(description = "监控告警")
public class MonitoringAlert {

    @TableId(type = IdType.AUTO)
    @Schema(description = "告警ID")
    private Long id;

    @Schema(description = "告警类型：service_health-服务健康, business_metric-业务指标, system_resource-系统资源")
    private String alertType;

    @Schema(description = "告警级别：info-信息, warning-警告, critical-严重, emergency-紧急")
    private String alertLevel;

    @Schema(description = "告警标题")
    private String title;

    @Schema(description = "告警描述")
    private String description;

    @Schema(description = "告警状态：pending-待处理, processing-处理中, resolved-已解决, ignored-已忽略")
    private String status;

    @Schema(description = "告警来源")
    private String source;

    @Schema(description = "指标类型")
    private String metricType;

    @Schema(description = "指标阈值")
    private Double threshold;

    @Schema(description = "实际值")
    private Double actualValue;

    @Schema(description = "关联服务名称")
    private String serviceName;

    @Schema(description = "关联服务实例ID")
    private String instanceId;

    @Schema(description = "告警对象ID")
    private Long targetId;

    @Schema(description = "告警对象类型")
    private String targetType;

    @Schema(description = "通知方式：email-邮件, sms-短信, webhook-Webhook, push-推送")
    private String notificationMethod;

    @Schema(description = "通知状态：pending-待发送, sent-已发送, failed-发送失败")
    private String notificationStatus;

    @Schema(description = "通知接收人")
    private String notificationRecipient;

    @Schema(description = "通知时间")
    private LocalDateTime notificationTime;

    @Schema(description = "处理人ID")
    private Long handlerId;

    @Schema(description = "处理人姓名")
    private String handlerName;

    @Schema(description = "处理时间")
    private LocalDateTime handledAt;

    @Schema(description = "处理备注")
    private String handleRemark;

    @Schema(description = "解决方案")
    private String solution;

    @Schema(description = "告警触发次数")
    private Integer triggerCount;

    @Schema(description = "首次触发时间")
    private LocalDateTime firstTriggeredAt;

    @Schema(description = "最后触发时间")
    private LocalDateTime lastTriggeredAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
