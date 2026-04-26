package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 操作日志 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditOperationLogDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private Integer operatorId;

    private String operatorName;

    private String operationType;

    private String operationModule;

    private Integer operationTargetId;

    private String operationTargetName;

    private String operationDescription;

    private String requestUrl;

    private String requestMethod;

    private String requestParams;

    private Integer responseCode;

    private String beforeData;

    private String afterData;

    private String diffData;

    private String ipAddress;

    private String ipLocation;

    private String userAgent;

    private String sessionId;

    private Integer executionTime;

    private String status;

    private String errorMessage;

    private LocalDateTime createdAt;
}
