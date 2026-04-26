package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PolicyConsentDTO {

    private Integer id;

    private Integer userId;

    private Integer policyId;

    private Boolean agreed;

    private LocalDateTime consentTime;

    private String ipAddress;

    private String username;

    private String policyName;

    private String policyType;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
