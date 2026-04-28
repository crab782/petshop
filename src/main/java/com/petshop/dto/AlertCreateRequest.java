package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "告警创建请求DTO")
public class AlertCreateRequest {

    @NotBlank(message = "告警类型不能为空")
    @Schema(description = "告警类型：service_health-服务健康, business_metric-业务指标, system_resource-系统资源", required = true)
    private String alertType;

    @NotBlank(message = "告警级别不能为空")
    @Schema(description = "告警级别：info-信息, warning-警告, critical-严重, emergency-紧急", required = true)
    private String alertLevel;

    @NotBlank(message = "告警标题不能为空")
    @Size(max = 200, message = "告警标题长度不能超过200个字符")
    @Schema(description = "告警标题", required = true)
    private String title;

    @Size(max = 2000, message = "告警描述长度不能超过2000个字符")
    @Schema(description = "告警描述")
    private String description;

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

    @Schema(description = "通知接收人")
    private String notificationRecipient;
}
