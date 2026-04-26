package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * API 审计日志查询参数 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditApiLogQuery implements Serializable {

    private static final long serialVersionUID = 1L;

    private String requestId;

    private String requestUrl;

    private String requestMethod;

    private Integer userId;

    private String userType;

    private String ipAddress;

    private Boolean isBlocked;

    private Boolean isCrawler;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Integer pageNum = 1;

    private Integer pageSize = 10;
}
