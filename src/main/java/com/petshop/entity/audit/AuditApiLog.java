package com.petshop.entity.audit;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * API 调用日志实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("audit_api_log")
public class AuditApiLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("request_id")
    private String requestId;

    @TableField("request_url")
    private String requestUrl;

    @TableField("request_method")
    private String requestMethod;

    @TableField("request_params")
    private String requestParams;

    @TableField("request_headers")
    private String requestHeaders;

    @TableField("response_code")
    private Integer responseCode;

    @TableField("response_body")
    private String responseBody;

    @TableField("user_id")
    private Integer userId;

    @TableField("user_type")
    private String userType;

    @TableField("ip_address")
    private String ipAddress;

    @TableField("ip_location")
    private String ipLocation;

    @TableField("user_agent")
    private String userAgent;

    @TableField("execution_time")
    private Integer executionTime;

    @TableField("request_time")
    private LocalDateTime requestTime;

    @TableField("is_blocked")
    private Boolean isBlocked;

    @TableField("block_reason")
    private String blockReason;

    @TableField("is_crawler")
    private Boolean isCrawler;

    @TableField("crawler_type")
    private String crawlerType;

    @TableField("rate_limit_key")
    private String rateLimitKey;

    @TableField("rate_limit_count")
    private Integer rateLimitCount;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
