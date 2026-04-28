package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ApiKeyDTO {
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
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
