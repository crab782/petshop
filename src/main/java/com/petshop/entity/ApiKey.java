package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("api_key")
public class ApiKey {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private Integer appId;

    private String keyName;

    private String accessKey;

    private String secretKey;

    private String keyType;

    private String status;

    private String permissions;

    private String ipWhitelist;

    private Integer rateLimit;

    private Integer dailyLimit;

    private Long totalCalls;

    private LocalDateTime lastCallAt;

    private LocalDateTime expiresAt;

    private LocalDateTime lastRotatedAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
