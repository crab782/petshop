package com.petshop.entity.api;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("api_call_log")
public class ApiCallLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("api_key_id")
    private Long apiKeyId;

    @TableField("access_key")
    private String accessKey;

    @TableField("request_id")
    private String requestId;

    @TableField("request_method")
    private String requestMethod;

    @TableField("request_path")
    private String requestPath;

    @TableField("api_path")
    private String apiPath;

    @TableField("method")
    private String method;

    @TableField("request_params")
    private String requestParams;

    @TableField("request_body")
    private String requestBody;

    @TableField("response_code")
    private Integer responseCode;

    @TableField("response_body")
    private String responseBody;

    @TableField("response_time")
    private Long responseTime;

    @TableField("client_ip")
    private String clientIp;

    @TableField("user_agent")
    private String userAgent;

    @TableField("duration")
    private Long duration;

    @TableField("status_code")
    private Integer statusCode;

    @TableField("error_message")
    private String errorMessage;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
