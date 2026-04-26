package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 安全告警 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditSecurityAlertDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private String alertType;

    private String alertLevel;

    private String alertTitle;

    private String alertContent;

    private String alertSource;

    private Integer relatedUserId;

    private String relatedIp;

    private String relatedRequestId;

    private String evidenceData;

    private Boolean notificationSent;

    private LocalDateTime notificationTime;

    private String notificationMethods;

    private String status;

    private Integer handlerId;

    private String handlerName;

    private String handleResult;

    private LocalDateTime handledAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
