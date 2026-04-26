package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 操作日志查询参数 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditOperationLogQuery implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer operatorId;

    private String operatorName;

    private String operationType;

    private String operationModule;

    private String requestUrl;

    private String ipAddress;

    private String status;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Integer pageNum = 1;

    private Integer pageSize = 10;
}
