package com.petshop.entity.audit;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 操作日志实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("audit_operation_log")
public class AuditOperationLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("operator_id")
    private Integer operatorId;

    @TableField("operator_name")
    private String operatorName;

    @TableField("operation_type")
    private String operationType;

    @TableField("operation_module")
    private String operationModule;

    @TableField("operation_target_id")
    private Integer operationTargetId;

    @TableField("operation_target_name")
    private String operationTargetName;

    @TableField("operation_description")
    private String operationDescription;

    @TableField("request_url")
    private String requestUrl;

    @TableField("request_method")
    private String requestMethod;

    @TableField("request_params")
    private String requestParams;

    @TableField("response_code")
    private Integer responseCode;

    @TableField("before_data")
    private String beforeData;

    @TableField("after_data")
    private String afterData;

    @TableField("diff_data")
    private String diffData;

    @TableField("ip_address")
    private String ipAddress;

    @TableField("ip_location")
    private String ipLocation;

    @TableField("user_agent")
    private String userAgent;

    @TableField("session_id")
    private String sessionId;

    @TableField("execution_time")
    private Integer executionTime;

    @TableField("status")
    private String status;

    @TableField("error_message")
    private String errorMessage;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
