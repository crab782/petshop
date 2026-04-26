package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * API 审计日志 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditApiLogDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private String requestId;

    private String requestUrl;

    private String requestMethod;

    private String requestParams;

    private String requestHeaders;

    private Integer responseCode;

    private String responseBody;

    private Integer userId;

    private String userType;

    private String ipAddress;

    private String ipLocation;

    private String userAgent;

    private Integer executionTime;

    private LocalDateTime requestTime;

    private Boolean isBlocked;

    private String blockReason;

    private Boolean isCrawler;

    private String crawlerType;

    private String rateLimitKey;

    private Integer rateLimitCount;

    private LocalDateTime createdAt;
}
