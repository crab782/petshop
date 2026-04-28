package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ApiKeyCreateRequest {
    private Integer applicationId;
    private String keyName;
    private String keyType;
    private String permissions;
    private String ipWhitelist;
    private Integer rateLimit;
    private Integer dailyLimit;
    private LocalDateTime expiresAt;
}
