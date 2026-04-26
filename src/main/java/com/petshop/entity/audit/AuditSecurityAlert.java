package com.petshop.entity.audit;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 安全告警实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("audit_security_alert")
public class AuditSecurityAlert implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("alert_type")
    private String alertType;

    @TableField("alert_level")
    private String alertLevel;

    @TableField("alert_title")
    private String alertTitle;

    @TableField("alert_content")
    private String alertContent;

    @TableField("alert_source")
    private String alertSource;

    @TableField("related_user_id")
    private Integer relatedUserId;

    @TableField("related_ip")
    private String relatedIp;

    @TableField("related_request_id")
    private String relatedRequestId;

    @TableField("evidence_data")
    private String evidenceData;

    @TableField("notification_sent")
    private Boolean notificationSent;

    @TableField("notification_time")
    private LocalDateTime notificationTime;

    @TableField("notification_methods")
    private String notificationMethods;

    @TableField("status")
    private String status;

    @TableField("handler_id")
    private Integer handlerId;

    @TableField("handler_name")
    private String handlerName;

    @TableField("handle_result")
    private String handleResult;

    @TableField("handled_at")
    private LocalDateTime handledAt;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
