package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 安全告警查询参数 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditAlertQuery implements Serializable {

    private static final long serialVersionUID = 1L;

    private String alertType;

    private String alertLevel;

    private String status;

    private Integer relatedUserId;

    private String relatedIp;

    private Boolean notificationSent;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Integer pageNum = 1;

    private Integer pageSize = 10;
}
