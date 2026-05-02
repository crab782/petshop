package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("api_access_log")
public class ApiAccessLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("access_key")
    private String accessKey;

    @TableField("api_path")
    private String apiPath;

    @TableField("method")
    private String method;

    @TableField("status_code")
    private Integer statusCode;

    @TableField("response_time")
    private Long responseTime;

    @TableField("ip_address")
    private String ipAddress;

    @TableField("request_time")
    private LocalDateTime requestTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
