package com.petshop.dto;

import lombok.Data;

@Data
public class ApiKeyPermissionUpdateRequest {
    private String permissions;
    private String ipWhitelist;
    private Integer rateLimit;
    private Integer dailyLimit;
}
